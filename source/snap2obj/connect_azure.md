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

2.  Choose your names. The storage account name must be unique across Azure, with 3 to 24 lowercase letters and numbers.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    RG="my-resource-group"
    LOCATION="eastus"
    STORAGE_ACCOUNT_NAME="mywekalab123"
    CONTAINER_NAME="weka-snapshots"
    ```

3.  Azure Blob Storage containers live inside a storage account, so create a storage account first.

    ```bash
    az storage account create \
      --name $STORAGE_ACCOUNT_NAME \
      --resource-group $RG \
      --location $LOCATION \
      --sku Standard_LRS
    ```

4.  Create the container within your storage account. This is the Azure equivalent of an S3 bucket.

    ```bash
    az storage container create \
      --name $CONTAINER_NAME \
      --account-name $STORAGE_ACCOUNT_NAME
    ```

5.  Retrieve your secret key. You will need the **value** below.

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

6.  Go back to the computer where you ran Terraform. Set the key file and backend address from the Terraform output.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    SSH_KEY="/path/to/key.pem"
    BACKEND_PUBLIC_IP="192.0.2.10"
    ```

7.  SSH into the backend.

    ```bash
    ssh -i "$SSH_KEY" weka@$BACKEND_PUBLIC_IP
    ```

## Connect it to WEKA

1.  On the backend, set the names again. Your Cloud Shell variables do not carry over.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    STORAGE_ACCOUNT_NAME="mywekalab123"
    CONTAINER_NAME="weka-snapshots"
    FS_NAME="default"      # file system to use
    ```

2.  Enter the storage account key you just retrieved. It stays off the screen and out of your shell history.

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
