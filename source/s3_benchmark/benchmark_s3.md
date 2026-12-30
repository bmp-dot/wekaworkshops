# Benchmark S3

```{div} eyebrow part-3 of-3
S3 Lab · Part 3 of 3
```

You will use [elbencho](https://github.com/breuner/elbencho), an open source storage benchmark, to measure S3 throughput and latency from your client.

```{admonition} Before you start
:class: tip

- The bucket and access keys from Part 2
- About 13 GB of free space in the **default** file system
```

## Set up elbencho

1.  Install it on the client. The static build includes S3 support.

    ```bash
    RELEASE=https://github.com/breuner/elbencho/releases/latest/download
    curl -LO $RELEASE/elbencho-static-x86_64.tar.gz
    tar -xzf elbencho-static-x86_64.tar.gz
    sudo install elbencho /usr/local/bin/
    elbencho --version
    ```

2.  If you opened a new terminal since Part 2, enter your keys again. elbencho reads them from the environment, so they never appear on the command line.

    ```bash
    read -rp "Access key: " AWS_ACCESS_KEY_ID
    read -rsp "Secret key: " AWS_SECRET_ACCESS_KEY
    export AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY
    ```

3.  List the S3 endpoints to test, separated by commas. Adding more backends spreads the load across the cluster.

    ```bash
    export S3_ENDPOINTS="https://<backend-1>:9000,https://<backend-2>:9000"
    ```

## Measure throughput

1.  Write large objects. This uses 16 threads with 50 objects of 16 MiB each, about 12.5 GiB in total.

    ```bash
    elbencho --s3endpoints $S3_ENDPOINTS \
      --write --threads 16 --dirs 1 --files 50 \
      --size 16m --block 16m \
      --s3objprefix throughput/ lab-bucket
    ```

2.  Read them back.

    ```bash
    elbencho --s3endpoints $S3_ENDPOINTS \
      --read --threads 16 --dirs 1 --files 50 \
      --size 16m --block 16m \
      --s3objprefix throughput/ lab-bucket
    ```

3.  Compare the **Throughput MiB/s** lines from the two runs. If the numbers look low, raise `--threads` or add endpoints, and check whether the client's network is the limit.

## Measure latency

1.  Write and read small objects with a single thread. `--lat` adds the minimum, average and maximum latency to the results.

    ```bash
    elbencho --s3endpoints $S3_ENDPOINTS \
      --write --read --lat --threads 1 --dirs 1 --files 1000 \
      --size 4k --block 4k \
      --s3objprefix latency/ lab-bucket
    ```

## Clean up

1.  On a WEKA backend, delete the bucket.

    ```{warning}
    This deletes everything in **lab-bucket**.
    ```

    ```bash
    weka s3 bucket remove lab-bucket
    ```

2.  Remove the lab user.

    ```bash
    weka s3 policy detach lab-s3-user
    weka user remove lab-s3-user
    ```

3.  If nothing else uses S3 on this cluster, stop the service.

    ```bash
    weka s3 cluster remove
    ```

    ```{note}
    Leave `.config_fs` in place. Other protocols may be using it.
    ```
