# Setup

- **DynamoDB:** uses the `hello-node-users` table (DynamoDB has no database
  concept) and the AWS SDK credential chain. Set `AWS_REGION` and
  `DYNAMODB_TABLE` as needed. Create the table in your selected region first:

    ```sh
    aws dynamodb create-table \
      --table-name hello-node-users \
      --attribute-definitions AttributeName=id,AttributeType=S \
      --key-schema AttributeName=id,KeyType=HASH \
      --billing-mode PAY_PER_REQUEST
    ```
