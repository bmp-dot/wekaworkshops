# Connect Existing Object Store

```{div} eyebrow part-5 of-6
Snap2Obj Lab · Part 5 of 6
```

From the AWS cluster, you will now connect the Azure blob container you created in {doc}`Part 2 <../snap_connect_azure_obj/connect_azure_obj>`.

## Connect it to WEKA

1.  Add the existing remote bucket to your WEKA cluster. You will need these values from Part 2:

    - `STORAGE_ACCOUNT_NAME`
    - `CONTAINER_NAME`
    - `STORAGE_ACCOUNT_ACCESS_KEY`

    ```bash
    weka fs tier s3 add azure-obs \
      --site local \
      --obs-name default-local \
      --obs-type AZURE \
      --hostname $STORAGE_ACCOUNT_NAME.blob.core.windows.net \
      --port 443 \
      --bucket $CONTAINER_NAME \
      --access-key-id $STORAGE_ACCOUNT_NAME \
      --secret-key $STORAGE_ACCOUNT_ACCESS_KEY \
      --protocol https \
      --auth-method AWSSignature4
    ```

2.  Attach the bucket to your **default** file system.

    ```bash
    weka fs tier s3 attach default azure-obs --mode remote
    ```
