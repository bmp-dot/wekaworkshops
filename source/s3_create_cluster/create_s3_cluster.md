# Create the S3 Cluster

```{div} eyebrow part-1 of-3
S3 Lab · Part 1 of 3
```

WEKA can serve the same file system over POSIX and S3. In this lab you will turn on the S3 service, create a bucket and a user, then measure how fast it runs.

```{admonition} Before you start
:class: tip

- A running WEKA 5.1 cluster with a file system named **default**
- 100 GB of free capacity for the protocol configuration file system
- Cluster admin access to the WEKA CLI on a backend
- Port 9000 open between your client and the backends
```

## Prepare the cluster

1.  SSH into one of your WEKA backends and log in to the cluster.

    ```bash
    weka user login
    ```

2.  Check whether the configuration file system already exists. WEKA protocols such as S3 and NFS share it, so you only need one per cluster.

    ```bash
    weka fs
    ```

3.  If `.config_fs` is not listed, create it. Do not use tiering or thin provisioning for this file system.

    ```bash
    weka fs add .config_fs default 100GB
    ```

    ```{note}
    The second value is the file system group. If your group is not called **default**, use your own group name.
    ```

## Start the S3 service

1.  List the cluster containers and find the frontend containers. Note the ID of each one that should serve S3.

    ```bash
    weka cluster container
    ```

2.  Save the IDs as a comma-separated list with no spaces. Replace the placeholder with your own IDs.

    ```bash
    export S3_CONTAINERS="<id1>,<id2>,<id3>"
    ```

3.  Create the S3 cluster on those containers.

    ```bash
    weka s3 cluster add .config_fs \
      --default-fs-name default \
      --port 9000 \
      --container $S3_CONTAINERS
    ```

    ```{tip}
    To run S3 on every backend, replace the `--container` line with `--all-servers`.
    ```

4.  Check that every container reports ready. This can take a minute.

    ```bash
    weka s3 cluster status
    ```
