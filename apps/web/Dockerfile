FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./
COPY apps/web/package.json apps/web/
RUN npm install
COPY apps/web apps/web
RUN npm run build --workspace=@sentinel/web
EXPOSE 3000
CMD ["npm", "run", "start", "--workspace=@sentinel/web"]
