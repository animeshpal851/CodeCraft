FROM node:20-bookworm

# Install Java 21 using Microsoft's OpenJDK distribution
RUN apt-get update && \
    apt-get install -y wget apt-transport-https gpg && \
    wget -qO- https://packages.microsoft.com/keys/microsoft.asc | gpg --dearmor > /usr/share/keyrings/microsoft.gpg && \
    echo "deb [arch=amd64 signed-by=/usr/share/keyrings/microsoft.gpg] https://packages.microsoft.com/debian/12/prod bookworm main" > /etc/apt/sources.list.d/microsoft-prod.list && \
    apt-get update && \
    apt-get install -y msopenjdk-21 build-essential && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

# Verify installed compilers
RUN java -version && \
    javac -version && \
    gcc --version && \
    g++ --version

EXPOSE 5000

CMD ["npm", "start"]