FROM node:14-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000

# Copiar el archivo bash
COPY run.bash /app/run.bash

# Hacerlo ejecutable
RUN chmod +x /app/run.bash

# Ejecutar el script
CMD ["/app/run.bash"]
