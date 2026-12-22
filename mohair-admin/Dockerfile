FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=https://api.mohair-studio.rs/api
ARG VITE_SHOP_URL=https://mohair-studio.rs
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_SHOP_URL=$VITE_SHOP_URL
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
