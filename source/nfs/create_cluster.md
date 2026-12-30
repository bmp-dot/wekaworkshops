# Create the NFS Cluster

```{div} eyebrow part-1 of-3
NFS Lab · Part 1 of 3
```

NFS lets a machine use WEKA without installing the WEKA client. In this lab you will turn on the NFS service, mount a file system from an ordinary Linux client, then take a server away and watch the client carry on.

```{admonition} Before you start
:class: tip

- A running WEKA cluster with a file system, on AWS or your own hardware. The floating IPs in this lab do not work on Azure, Google Cloud or Oracle Cloud.
- At least two backends whose network ports are on the same subnet
- Two or more unused IP addresses in that subnet
- 100 GB of free capacity, if the cluster has no protocol configuration file system yet
- Cluster admin access to the WEKA CLI, and SSH access to the backends
- TCP port 2049 open between your client and the backends
```

## Prepare the servers

1.  On **each backend that will serve NFS**, turn off the operating system's own NFS status services. They conflict with WEKA's.

    ```bash
    sudo systemctl mask --now rpc-statd rpc-statd-notify
    ```

    ::::{div} ver v50
    ```{note}
    The 5.0 documentation does not list this step. It comes from the 5.1 and 6.0 documentation.
    ```
    ::::

    ```{important}
    Do not mount any NFS file system on these servers, from WEKA or anywhere else.
    ```

2.  On one backend, log in to the cluster.

    ```bash
    weka user login
    ```

3.  Set the name of your file system group. `weka fs group` lists yours.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    FS_GROUP="default"
    ```

4.  Check whether `.config_fs` already exists. WEKA protocols share it, so if you did the S3 lab you already have it.

    ```bash
    weka fs
    ```

5.  If it is not listed, create it. Do not use tiering or thin provisioning for this file system.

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

6.  Tell NFS to keep its configuration there. NFSv4 needs this.

    ```{warning}
    This can restart the NFS service. If the cluster already serves NFS, its clients may see a short pause.
    ```

    ```bash
    weka nfs global-config set --config-fs .config_fs
    ```

## Choose the containers and ports

1.  List the backend containers and find the **frontend0** rows. NFS runs on the frontend containers, so those are the only IDs you want. Skip **drives0** and **compute0**.

    ```bash
    weka cluster container --backends -o id,hostname,container,status
    ```

    In this example from a six-backend cluster, the frontends are **12 to 17**. Your IDs may be different, so go by the container name.

    ```text
    ID  HOSTNAME   CONTAINER  STATUS
    0   backend-1  drives0    UP      <- skip
    ...
    6   backend-1  compute0   UP      <- skip
    ...
    12  backend-1  frontend0  UP      <- use
    13  backend-2  frontend0  UP      <- use
    ...
    17  backend-6  frontend0  UP      <- use
    ```

2.  On each of those backends, find the network port that your NFS clients can reach. It must already have its own IP address. Note its name, such as `eth1`.

    ```bash
    ip -br addr
    ```

## Create the interface group

An interface group is the set of servers and ports that serve NFS. Clients connect to its **floating IPs**, which WEKA moves to another server if one fails.

1.  Set the details of your NFS network. The netmask and gateway are those of the NFS subnet. Write the floating IPs as a range, with only the last number after the dash.

    ```{warning}
    For the floating IPs, use addresses that nothing else is using. WEKA sets them up on the servers for you, so do not configure them yourself.
    ```

    ::::{div} ver v50 v51
    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    NFS_NETMASK="255.255.255.0"
    ```
    ::::

    ::::{div} ver v60
    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    NFS_NETMASK="24"
    ```
    ::::

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    NFS_GATEWAY="192.0.2.1"
    FLOATING_IPS="192.0.2.101-102"

    # One frontend0 container ID and network port for each server
    CONTAINER_1="12"
    PORT_1="eth1"
    CONTAINER_2="13"
    PORT_2="eth1"
    ```

2.  Create the group.

    ::::{div} ver v50 v51
    ```bash
    weka nfs interface-group add nfs-lab NFS \
      --subnet $NFS_NETMASK \
      --gateway $NFS_GATEWAY
    ```
    ::::

    ::::{div} ver v60
    ```bash
    weka nfs interface-group add nfs-lab \
      --netmask $NFS_NETMASK \
      --gateway $NFS_GATEWAY
    ```
    ::::

3.  Add one port from each server. Two servers are the minimum, or there is nowhere to fail over to. For more, repeat the line with their IDs and ports.

    ```bash
    weka nfs interface-group port add nfs-lab $CONTAINER_1 $PORT_1
    weka nfs interface-group port add nfs-lab $CONTAINER_2 $PORT_2
    ```

4.  Add the floating IPs.

    ```bash
    weka nfs interface-group ip-range add nfs-lab $FLOATING_IPS
    ```

5.  Check the group's status, then see which server holds each floating IP.

    ```bash
    weka nfs interface-group
    weka nfs interface-group assignment
    ```

```{note}
This group covers the loss of a server. For full high availability, WEKA's documentation calls for two interface groups, with their ports spread so that no single switch can take NFS down.
```
