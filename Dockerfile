# The documentation website's one Docker configuration.
#
#   dev     Node plus git, the image ./dev.sh runs npm in (--target dev), with
#           the repository mounted at /src. Bump DOCS_IMAGE's tag in dev.sh
#           when changing this stage.
#   (last)  the hosted site (e.g. a Render Docker web service): the site built
#           in the image, served by nginx on $PORT (Render sets it; 10000
#           otherwise).
#
#   docker build -t audiopi-website .
#   docker run --rm -p 8080:10000 audiopi-website

ARG NODE_IMAGE=node:24.21.0-alpine3.24

FROM ${NODE_IMAGE} AS dev
# git: VuePress's git plugin reads each page's history for "Last updated" and
# contributors. The repository may look owned by someone else inside the
# container (Docker Desktop's file sharing), hence safe.directory.
RUN apk add --no-cache git \
    && git config --system --add safe.directory /src

FROM dev AS build
# Without .git in the build context (or with a shallow clone), "Last updated"
# and contributors are missing or approximate; the build still succeeds.
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM nginx:1.28.0-alpine
ENV PORT=10000
# The image renders /etc/nginx/templates/*.template into conf.d with the
# environment substituted (here, $PORT) when the container starts.
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /src/docs/.vuepress/dist /usr/share/nginx/html
EXPOSE 10000
