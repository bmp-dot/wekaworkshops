# Create the S3 Cluster

```{div} eyebrow part-1 of-3
S3 Lab · Part 1 of 3
```

WEKA can serve the same file system over POSIX and S3. In this lab you will turn on the S3 service, create a bucket and a user, then measure how fast it runs.

```{admonition} Before you start
:class: tip

- A running WEKA cluster with a file system
- 100 GB of free capacity for the protocol configuration file system
- Cluster admin access to the WEKA CLI on a backend
- Port 9000 open between your client and the backends
```

## Prepare the cluster

1.  SSH into one of your WEKA backends and log in to the cluster.

    ```bash
    weka user login
    ```

2.  Set the names of your file system and file system group. Both are **default** on many clusters. `weka fs` and `weka fs group` list yours.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    FS_NAME="default"      # file system where new buckets go
    FS_GROUP="default"     # file system group
    ```

3.  Check whether the configuration file system already exists. WEKA protocols such as S3 and NFS share it, so you only need one per cluster.

    ```bash
    weka fs
    ```

4.  If `.config_fs` is not listed, create it. Do not use tiering or thin provisioning for this file system.

    ::::{div} ver v50 v51
    ```bash
    weka fs add .config_fs $FS_GROUP 100GB
    ```
    ::::

    ::::{div} ver v60
    ```bash
    weka fs add .config_fs 100GB --fs-group $FS_GROUP
    ```
    ::::

## Start the S3 service

1.  List the backend containers.

    ```bash
    weka cluster container --backends -o id,hostname,container,status
    ```

2.  Find the **frontend0** rows. S3 runs on the frontend containers, so those are the only IDs you want. Skip **drives0** and **compute0**.

    This example is from a cluster with six backends, each running three containers. There is one frontend per backend, so the IDs to use are **12 to 17**:

    ```text
    ID  HOSTNAME   CONTAINER  STATUS
    0   backend-1  drives0    UP      <- skip
    ...
    6   backend-1  compute0   UP      <- skip
    ...
    12  backend-1  frontend0  UP      <- use
    13  backend-2  frontend0  UP      <- use
    14  backend-3  frontend0  UP      <- use
    15  backend-4  frontend0  UP      <- use
    16  backend-5  frontend0  UP      <- use
    17  backend-6  frontend0  UP      <- use
    ```

    ```{important}
    Your IDs may be different. Go by the container name, not the number, and check that each one is **UP**.
    ```

3.  Save the frontend IDs as a comma-separated list with no spaces.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    # One frontend0 container ID per backend
    S3_CONTAINERS="12,13,14,15,16,17"
    ```

4.  Create the S3 cluster on those containers. `.config_fs` holds the S3 configuration, your file system is where new buckets go unless you choose another, and 9000 is the port clients connect to.

    ::::{div} ver v50
    ```bash
    weka s3 cluster add $FS_NAME .config_fs \
      --port 9000 \
      --container $S3_CONTAINERS
    ```
    ::::

    ::::{div} ver v51 v60
    ```bash
    weka s3 cluster add .config_fs \
      --default-fs-name $FS_NAME \
      --port 9000 \
      --container $S3_CONTAINERS
    ```
    ::::

    ```{tip}
    To run S3 on every backend, replace the `--container` line with `--all-servers`.
    ```

5.  Check the service on every container you listed. Repeat this until they are all ready.

    ```bash
    weka s3 cluster status
    ```
