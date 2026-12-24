# This stage installs our modules
FROM node:24-trixie AS modules

ENV NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Then we copy over the modules from above onto a `slim` image
FROM node:24-trixie-slim AS production

ENV container=docker NODE_ENV=production
WORKDIR /app

# If possible, run your container using `docker run --init`
# Otherwise, you can use `tini`:
RUN apt-get update && \
  apt-get install -y --no-install-recommends tini && \
  rm -rf /var/lib/apt/lists/*

ENTRYPOINT ["/usr/bin/tini", "--"]

COPY --from=modules /app .
COPY ./src ./src/

CMD ["node", "./src/server.js"]

FROM node:24-trixie AS develop

WORKDIR /app

RUN npm install -g nodemon
COPY --from=production /app .
CMD nodemon --inspect ./src/server.js
