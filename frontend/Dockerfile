# --- build the React app ---
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Docker builds use .env.docker (same-origin API via the nginx
# proxy). --mode docker makes Vite load .env.docker + .env.docker.local
# on top of .env, so the empty VITE_API_BASE wins.
RUN npx vite build --mode docker

# --- serve with nginx ---
FROM nginx:1.27-alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80