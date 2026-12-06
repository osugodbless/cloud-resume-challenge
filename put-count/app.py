import json

import boto3

dynamodb = boto3.client("dynamodb")

TABLE_NAME = "Count_Table"
KEY = {"Count": {"S": "Visitors"}}
CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
}


def lambda_handler(event, context):
    if event.get("httpMethod") == "OPTIONS":
        return {"statusCode": 200, "headers": CORS_HEADERS, "body": ""}

    try:
        response = dynamodb.update_item(
            TableName=TABLE_NAME,
            Key=KEY,
            UpdateExpression="SET visitor_count = if_not_exists(visitor_count, :start) + :inc",
            ExpressionAttributeValues={
                ":start": {"N": "0"},
                ":inc": {"N": "1"},
            },
            ReturnValues="UPDATED_NEW",
        )

        count = response["Attributes"]["visitor_count"]["N"]
        return {
            "statusCode": 200,
            "headers": CORS_HEADERS,
            "body": count,
        }
    except Exception as e:
        return {
            "statusCode": 500,
            "headers": CORS_HEADERS,
            "body": json.dumps({"error": str(e)}),
        }
