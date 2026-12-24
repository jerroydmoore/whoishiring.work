# This stage installs our modules
FROM node:24-bullseye

ENV container=docker NODE_ENV=production
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --prod

# Then we copy over the modules from above onto a `slim` image
FROM node:24-bullseye-slim

# If possible, run your container using `docker run --init`
# Otherwise, you can use `tini`:
RUN apt update && \
  apt install tini && \
  apt-get clean && \
  rm -rf /var/lib/apt/lists/*
ENTRYPOINT ["/usr/bin/tini", "--"]

COPY --from=0 /app .
COPY ./src ./src/

CMD node ./src/cli.js
