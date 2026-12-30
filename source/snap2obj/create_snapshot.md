# Create Snapshot

```{div} eyebrow part-3 of-6
Snap2Obj Lab · Part 3 of 6
```

You will SSH to the clients, create a sample data set, and snapshot it. That data will then be restored to a new cluster.

## Mount the Azure client

```{note}
Only needed if the Terraform script did not mount the file system for you.
```

```{code-block} bash
:caption: Your values: edit these, and set them again in any new terminal
:class: your-values

WEKA_BACKEND="192.0.2.10"     # any backend
FS_NAME="default"             # file system to mount
INTERFACE="eth1"              # client network port for WEKA traffic
CLIENT_IP="192.0.2.50"        # address of that port
NETMASK_BITS="24"
GATEWAY_IP="192.0.2.1"
MANAGEMENT_IP="192.0.2.51"    # client address for management traffic
```

```bash
sudo mkdir -p /mnt/weka
```

```bash
sudo mount -t wekafs \
  -o net=$INTERFACE/$CLIENT_IP/$NETMASK_BITS/$GATEWAY_IP \
  -o num_cores=1 \
  -o mgmt_ip=$MANAGEMENT_IP \
  $WEKA_BACKEND/$FS_NAME /mnt/weka
```

```bash
sudo chmod 777 /mnt/weka
```

## Create test data

1.  Go to the mounted file system.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    WEKA_MOUNT="/mnt/weka"
    ```

    ```bash
    cd $WEKA_MOUNT
    ```

2.  Create a small sample of test data using **dd**.

    ```bash
    for i in $(seq -w 1 10); do
      dd if=/dev/zero of="$(hostname)_file_part${i}.img" bs=50M count=10 status=progress
    done
    ```

3.  Take an md5sum of the test data to compare after the restore. Copy the output to a text file for reference.

    ```bash
    md5sum *
    ```

    ```{image} ./images/md5sum.png
    :class: bordered
    :alt: md5sum output
    ```

## Create and upload the snapshot

1.  Set the file system to snapshot, and a name for the snapshot.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    FS_NAME="default"      # file system to use
    SNAPSHOT="aspen"
    ```

2.  Create the snapshot.

    ```bash
    weka fs snapshot add $FS_NAME $SNAPSHOT
    ```

    ```{image} ./images/create_snap.png
    :class: bordered
    :alt: Snapshot create output
    ```

    ```{note}
    The screenshot uses `create`, an older name for `add`.
    ```

3.  Upload it to the remote object store.

    ```bash
    weka fs snapshot upload $FS_NAME $SNAPSHOT
    ```

    ```{image} ./images/upload_snap.png
    :class: bordered
    :alt: Snapshot upload output with the object store locator
    ```

    ```{important}
    Take note of your snapshot locator. You will need it for the restore.
    ```

4.  List your snapshots.

    ```bash
    weka fs snapshot
    ```
