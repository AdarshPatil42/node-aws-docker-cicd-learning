# Use the Node.js 20 Alpine image as the base image
FROM node:20-alpine

# Define the working directory for the app
ARG WORK_DIR=/pan-seed-api

# Create the working d irectory in the container
RUN mkdir -p ${WORK_DIR}
WORKDIR ${WORK_DIR}

# Copy package files and install dependencies
COPY pan-seed-api/package.json ${WORK_DIR}/

# Install only production dependencies
RUN npm install 

# Copy the rest of the application code into the container
COPY pan-seed-api/ ${WORK_DIR}

# Expose the application port
EXPOSE 9092

# Set the start command
CMD ["node", "src/index.js"]
