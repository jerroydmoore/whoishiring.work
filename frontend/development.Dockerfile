FROM node:24

ENV container=docker

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

EXPOSE 8000

COPY ./ ./

RUN chmod +x ./start.sh
CMD ["./start.sh"]
