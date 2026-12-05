FROM node:22-alpine AS build

WORKDIR /workspace

COPY client/package*.json ./client/
RUN cd client && npm ci

COPY client/ ./client/
COPY shared/ ./shared/

ARG VITE_API_URL=/api
ENV VITE_API_URL=${VITE_API_URL}

RUN cd client && npm run build

FROM nginx:alpine

COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/client/dist/ /usr/share/nginx/html/

EXPOSE 80
