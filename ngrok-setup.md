# Ngrok Deployment Guide

Use ngrok to expose your VerifiedHire Docker container to the internet for remote testing or demonstration.

## Prerequisites
1.  **ngrok Account**: Sign up at [ngrok.com](https://ngrok.com).
2.  **Authtoken**: Get your token from the ngrok dashboard.

## Option 1: Native Ngrok (Recommended)
If you have ngrok installed on your host machine:

1.  **Start Docker**:
    ```bash
    docker-compose up -d
    ```
2.  **Expose Port 8000**:
    ```bash
    ngrok http 8000
    ```
3.  **Use the Link**: Copy the `Forwarding` URL provided by ngrok.

## Option 2: Docker-only Ngrok
If you don't want to install ngrok locally, you can run it in Docker:

1.  **Run Ngrok Container**:
    ```bash
    docker run --net=host -it -e NGROK_AUTHTOKEN=<YOUR_TOKEN> ngrok/ngrok http 8000
    ```
    *(Replace `<YOUR_TOKEN>` with your actual token)*

## Important Security Note
> [!WARNING]
> Ngrok creates a public gateway to your local machine. 
> - Only share the link with trusted users.
> - Terminate the ngrok process (`Ctrl+C`) when finished to close the gateway.

## Persistence & Backups
- Your database is mapped to `./backend/verifiedhire.db`.
- To "backup", simply copy this file.
- If you move the project to a new machine, you can just run `docker-compose up` and your data will stay intact.
