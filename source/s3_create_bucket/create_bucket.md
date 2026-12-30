# Create a Bucket and User

```{div} eyebrow part-2 of-3
S3 Lab · Part 2 of 3
```

The S3 service is running, but nobody can use it yet. You will create a bucket, give a user access to it, and store your first object.

## Create the bucket and user

Run these on a WEKA backend.

1.  Create a bucket on the **default** file system.

    ```bash
    weka s3 bucket add lab-bucket --fs-name default
    ```

2.  Choose a password for the new user. It needs at least 8 characters, with an uppercase letter, a lowercase letter, and a number or special character. This command keeps it off the screen and out of your shell history.

    ```bash
    read -rs S3_PASSWORD
    ```

3.  Create a user with the **s3** role.

    ```bash
    weka user add lab-s3-user s3 "$S3_PASSWORD"
    ```

4.  Give the user read and write access. WEKA creates the user's access key and secret key at the same time.

    ```bash
    weka s3 policy attach readwrite lab-s3-user
    ```

    ```{important}
    The secret key is shown only once, so save both keys somewhere safe. If you lose them, run `weka s3 user keys-generate --user lab-s3-user` to get a new pair. The old pair stops working immediately.
    ```

## Store your first object

Run these on a client with the [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) installed.

1.  Enter your keys. You will be prompted for each one.

    ```bash
    read -rp "Access key: " AWS_ACCESS_KEY_ID
    read -rsp "Secret key: " AWS_SECRET_ACCESS_KEY
    export AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY
    ```

2.  Point to one of the backends that serves S3.

    ```bash
    export S3_ENDPOINT="https://<backend-address>:9000"
    ```

3.  Check that the client can reach it. Any HTTP code, even 403, means S3 is answering. `000` means there is no connection, so check the address and that port 9000 is open.

    ```bash
    curl -sk -o /dev/null -w "%{http_code}\n" $S3_ENDPOINT
    ```

4.  List the buckets. You should see **lab-bucket**. The first line hides the certificate warning that would otherwise appear after every command.

    ```bash
    export PYTHONWARNINGS="ignore:Unverified HTTPS request"
    aws s3 ls --endpoint-url $S3_ENDPOINT --no-verify-ssl
    ```

    ```{warning}
    `--no-verify-ssl` is for lab clusters with a self-signed certificate. In production, install a trusted certificate and leave this option out.
    ```

5.  Upload a file.

    ```bash
    echo "hello from S3" > hello.txt
    aws s3 cp hello.txt s3://lab-bucket/ \
      --endpoint-url $S3_ENDPOINT --no-verify-ssl
    ```

6.  Check that the object is in the bucket.

    ```bash
    aws s3 ls s3://lab-bucket/ \
      --endpoint-url $S3_ENDPOINT --no-verify-ssl
    ```

7.  Read it back.

    ```bash
    aws s3 cp s3://lab-bucket/hello.txt - \
      --endpoint-url $S3_ENDPOINT --no-verify-ssl
    ```

8.  If this client also has the **default** file system mounted at `/mnt/weka`, read the same object as a file. There is no copy: S3 and POSIX share the data.

    ```bash
    sudo cat /mnt/weka/lab-bucket/hello.txt
    ```

## Test a multipart upload

S3 tools split large files into parts and upload them in parallel. Check that this works before you rely on it for real data.

1.  Create a 64 MiB file and upload it. By default, the AWS CLI splits anything of 8 MB or more.

    ```bash
    dd if=/dev/urandom of=big.bin bs=1M count=64
    aws s3 cp big.bin s3://lab-bucket/ \
      --endpoint-url $S3_ENDPOINT --no-verify-ssl
    ```

2.  Look at the object's ETag. A number after a dash at the end, such as `-8`, is the number of parts.

    ```bash
    aws s3api head-object --bucket lab-bucket --key big.bin \
      --query ETag --endpoint-url $S3_ENDPOINT --no-verify-ssl
    ```

3.  Download it and compare it with the original.

    ```bash
    aws s3 cp s3://lab-bucket/big.bin big-copy.bin \
      --endpoint-url $S3_ENDPOINT --no-verify-ssl
    cmp big.bin big-copy.bin && echo "Files match"
    ```
