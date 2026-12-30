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

3.  Save the frontend IDs as a comma-separated list with no spaces. Replace the example with your own IDs.

    ```bash
    # One frontend0 container ID per backend
    export S3_CONTAINERS="12,13,14,15,16,17"
    ```

4.  Create the S3 cluster on those containers. `.config_fs` holds the S3 configuration, **default** is where new buckets go unless you choose another file system, and 9000 is the port clients connect to.

    ```bash
    weka s3 cluster add .config_fs \
      --default-fs-name default \
      --port 9000 \
      --container $S3_CONTAINERS
    ```

    ```{tip}
    To run S3 on every backend, replace the `--container` line with `--all-servers`.
    ```

5.  Check that every container you listed reports ready. This can take a minute.

    ```bash
    weka s3 cluster status
    ```
