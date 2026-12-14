FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./
COPY packages/database/package.json packages/database/
COPY apps/api/package.json apps/api/
RUN npm install --omit=dev
COPY packages/database packages/database
COPY apps/api apps/api
RUN npm run db:generate --workspace=@sentinel/database
RUN npm run build --workspace=@sentinel/database && npm run build --workspace=@sentinel/api
EXPOSE 4000
CMD ["npm", "run", "start", "--workspace=@sentinel/api"]
