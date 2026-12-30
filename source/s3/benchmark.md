# Benchmark S3

```{div} eyebrow part-3 of-3
S3 Lab · Part 3 of 3
```

You will use [elbencho](https://github.com/breuner/elbencho), an open source storage benchmark, to measure S3 throughput and latency from your client.

```{admonition} Before you start
:class: tip

- The bucket and access keys from Part 2
- About 14 GB of free space in the file system that holds the bucket, plus 3 GB per client for the optional test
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
    {
      read -rp "Access key: " AWS_ACCESS_KEY_ID
      read -rsp "Secret key: " AWS_SECRET_ACCESS_KEY; echo
      export AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY
    }
    ```

3.  List the S3 endpoints to test, separated by commas. Adding more backends spreads the load across the cluster.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    S3_ENDPOINTS="https://backend-1:9000,https://backend-2:9000"

    # Any one of them, used for the clean up
    S3_ENDPOINT="https://backend-1:9000"
    ```

## Test small objects

This shows how quickly the cluster handles many tiny objects, where the work is mostly metadata. Compare the objects per second in each result.

1.  Create 16,000 one-byte objects: 16 threads, each with 4 directories of 250 objects.

    ```bash
    elbencho --s3endpoints $S3_ENDPOINTS \
      --write --threads 16 --dirs 4 --files 250 \
      --size 1 --block 1 \
      --s3objprefix small/ lab-bucket
    ```

2.  List them in parallel. Keep the thread, directory and file counts the same so elbencho looks for the same objects.

    ```bash
    elbencho --s3endpoints $S3_ENDPOINTS \
      --s3listobjpar --threads 16 --dirs 4 --files 250 \
      --s3objprefix small/ lab-bucket
    ```

3.  Delete them.

    ```bash
    elbencho --s3endpoints $S3_ENDPOINTS \
      --delfiles --threads 16 --dirs 4 --files 250 \
      --s3objprefix small/ lab-bucket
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

## Optional: test from several clients

One client often runs out of network or CPU before the cluster does. To find the cluster's limit, run elbencho on several clients at once.

1.  Install elbencho on every client, then start its service on each one.

    ```bash
    elbencho --service
    ```

    ```{warning}
    Only do this on a trusted lab network. Your S3 keys are passed to each service, and anyone who can reach a service can use it.
    ```

2.  On one client, list all the clients taking part.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    CLIENTS="client-1,client-2"
    ```

3.  Run the write and read tests across all of them. Each client writes its own objects, about 2.5 GiB per client here.

    ```bash
    elbencho --hosts $CLIENTS --s3endpoints $S3_ENDPOINTS \
      --write --read --threads 16 --dirs 1 --files 10 \
      --size 16m --block 16m \
      --s3objprefix multi/ lab-bucket
    ```

4.  Stop the services.

    ```bash
    elbencho --hosts $CLIENTS --quit
    ```

## Clean up

1.  On the client, delete everything in the bucket. WEKA only removes a bucket that is empty.

    ```{warning}
    This permanently deletes every object in **lab-bucket**.
    ```

    ```bash
    aws s3 rm s3://lab-bucket --recursive \
      --endpoint-url $S3_ENDPOINT --no-verify-ssl
    ```

2.  On a WEKA backend, remove the bucket.

    ```bash
    weka s3 bucket remove lab-bucket
    ```

3.  Remove the lab user.

    ```bash
    weka s3 policy detach lab-s3-user
    weka user remove lab-s3-user
    ```

4.  If nothing else uses S3 on this cluster, stop the service.

    ```bash
    weka s3 cluster remove
    ```

    ```{note}
    Leave `.config_fs` in place. Other protocols may be using it.
    ```
