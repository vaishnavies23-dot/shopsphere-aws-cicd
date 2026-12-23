# Optional: runs the website in a container.
# The AWS deployment does not use this file. There, GitHub Actions uploads the built website to S3.
#
# docker build --build-arg VITE_API_URL=http://localhost:5000/api -t shopsphere-frontend client
# docker run -p 8080:80 shopsphere-frontend        then open http://localhost:8080

# Step 1: build the React app
FROM public.ecr.aws/docker/library/node:22-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# Step 2: serve the built files with nginx
FROM public.ecr.aws/docker/library/nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
