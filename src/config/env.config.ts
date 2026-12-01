import "dotenv/config";

const required = [
  "DB_URI",
  "JWT_SECRET",
  "JWT_EXPIRY",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "ALLOW_ORIGIN",
] as const;

const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  throw new Error(
    `Missing required environment variables: ${missing.join(", ")}`,
  );
}

const ENV_CONFIG = {
  port: Number(process.env.PORT) || 8000,
  node_env: process.env.NODE_ENV,
  db_uri: process.env.DB_URI as string,
  jwt_secret: process.env.JWT_SECRET as string,
  jwt_expiry: process.env.JWT_EXPIRY as string,
  cloudinary_cloud_name: process.env.CLOUDINARY_CLOUD_NAME as string,
  cloudinary_api_key: process.env.CLOUDINARY_API_KEY as string,
  cloudinary_api_secret: process.env.CLOUDINARY_API_SECRET as string,
  cloudinary_folder:
    process.env.CLOUDINARY_ROOT_FOLDER || "service-marketplace",
  allow_origin: process.env.ALLOW_ORIGIN as string,
};

export default ENV_CONFIG;
