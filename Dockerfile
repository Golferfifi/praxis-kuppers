FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm i --production
COPY . .
RUN mkdir -p data public/uploads && chown -R node:node /app
USER node
ENV PORT=8080
EXPOSE 8080
CMD ["npm","start"]
