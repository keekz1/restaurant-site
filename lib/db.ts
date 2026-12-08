import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { S3Client } from "@aws-sdk/client-s3";

export const REGION = "eu-north-1";
export const MENU_TABLE = "menu-items";
export const CATERING_TABLE = "catering-requests";
export const PHOTO_BUCKET = "restaurant-menu-photos-2026";

export const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: REGION }), {
  marshallOptions: { removeUndefinedValues: true },
});

export const s3 = new S3Client({ region: REGION });
