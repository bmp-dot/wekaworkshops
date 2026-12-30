# Connect Existing Object Store

```{div} eyebrow part-5 of-6
Snap2Obj Lab · Part 5 of 6
```

From the AWS cluster, you will now connect the Azure blob container you created in {doc}`Part 2 <connect_azure>`.

## Connect it to WEKA

1.  On a backend in the AWS cluster, set the same names you used in Part 2.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    STORAGE_ACCOUNT_NAME="mywekalab123"
    CONTAINER_NAME="weka-snapshots"
    FS_NAME="default"      # file system to use
    ```

2.  Enter the storage account key from Part 2. It stays off the screen and out of your shell history.

    ```bash
    { read -rsp "Storage account key: " STORAGE_ACCOUNT_ACCESS_KEY; echo; }
    ```

3.  Add the bucket to your WEKA cluster.

    ::::{div} ver v50 v51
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
      --protocol HTTPS \
      --auth-method AWSSignature4
    ```
    ::::

    ::::{div} ver v60
    ```bash
    weka fs tier s3 add azure-obs \
      --site local \
      --obs-name default-local \
      --obs-type azure \
      --hostname $STORAGE_ACCOUNT_NAME.blob.core.windows.net \
      --port 443 \
      --bucket $CONTAINER_NAME \
      --access-key-id $STORAGE_ACCOUNT_NAME \
      --secret-key $STORAGE_ACCOUNT_ACCESS_KEY \
      --protocol https \
      --auth-method awssignature4
    ```
    ::::

4.  Attach the bucket to your file system.

    ```bash
    weka fs tier s3 attach $FS_NAME azure-obs --mode remote
    ```
