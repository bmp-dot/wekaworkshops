# Set Up Snap2Object

```{div} eyebrow part-2 of-6
Snap2Obj Lab · Part 2 of 6
```

With the WEKA cluster running in Azure, you will now create a blob container and connect it to the cluster. This is where WEKA will store snapshot data, which you will later restore to a new cluster.

```{admonition} Before you start
:class: tip

- Admin access in Azure
```

## Create the object store in Azure

1.  Log on to the **Azure Portal** and start **Cloud Shell**.

    ```{image} ./images/cloud_shell.png
    :class: bordered
    :alt: Cloud Shell button in the Azure Portal
    ```

2.  Azure Blob Storage containers live inside a storage account, so create a storage account first.

    ```bash
    az storage account create \
      --name $STORAGE_ACCOUNT_NAME \
      --resource-group $RG \
      --location $LOCATION \
      --sku Standard_LRS
    ```

3.  Create the container within your storage account. This is the Azure equivalent of an S3 bucket.

    ```bash
    az storage container create \
      --name $CONTAINER_NAME \
      --account-name $STORAGE_ACCOUNT_NAME
    ```

4.  Retrieve your secret key.

    ```{warning}
    This prints a secret to your terminal. Only do this in a lab environment.
    ```

    ```bash
    az storage account keys list \
      --account-name $STORAGE_ACCOUNT_NAME \
      --query "[0].{keyName:keyName, value:value}" \
      --output json
    ```

    ```{image} ./images/azure_secret.png
    :class: bordered
    :alt: Storage account key output
    ```

5.  SSH into one of your WEKA backends. The location of the .pem file is in your Terraform output.

    ```bash
    ssh -i $SSH_KEY.pem weka@$BACKEND_PUBLIC_IP
    ```

## Connect it to WEKA

1.  Add the remote bucket to your WEKA cluster. You will need these values from the previous steps:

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
