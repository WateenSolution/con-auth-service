FROM node:20-alpine

WORKDIR /app

RUN apk add --no-cache git bash openssh curl

# Add GitHub to known_hosts for private repos
RUN mkdir -p ~/.ssh && ssh-keyscan github.com >> ~/.ssh/known_hosts

# Copy package files and install dependencies
COPY package.json yarn.lock ./
RUN --mount=type=ssh yarn install --frozen-lockfile


# Copy source code
COPY . .

RUN  npx prisma generate


EXPOSE 4000

CMD ["sh", "-c", "yarn migrate && yarn dev"]
