# build stage, to get the build folder
FROM node:lts-alpine AS builder
WORKDIR /app

COPY package.json .
RUN npm install
COPY . .

RUN npm run build


# run stage, to serve the build folder using nginx
FROM nginx
COPY --from=builder /app/dist /usr/share/nginx/html
