FROM node:22-alpine
WORKDIR /app
COPY . .
ENV PORT=7000
EXPOSE 7000
CMD ["node", "src/server.js"]