# Restore Snapshot

```{div} eyebrow part-6 of-6
Snap2Obj Lab · Part 6 of 6
```

You will run `weka fs download` to restore the file system to another WEKA cluster in a completely different cloud provider.

```{admonition} Before you start
:class: tip

- The snapshot locator you saved in {doc}`Part 3 <create_snapshot>`, and the md5sum output
- The AWS cluster, with the **azure-obs** bucket connected in {doc}`Part 5 <connect_aws>`
- 20 GiB of SSD capacity on the AWS cluster that is not assigned to any file system
```

## Restore the file system

Run these on a WEKA backend in AWS.

1.  If you no longer have the locator, list the snapshots on the **Azure** cluster and copy it from there.

    ```bash
    weka fs snapshot -o name,local_object_locator,remote_object_locator
    ```

2.  On the AWS backend, set the locator and your file system group.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    LOCATOR="paste-your-snapshot-locator-here"
    FS_GROUP="default"
    ```

3.  Create a new file system from the snapshot. The AWS cluster already has a file system named **default**, so this one is called **restored-fs**. It offers 100 GiB of space and uses 20 GiB of SSD.

    ```bash
    weka fs download restored-fs $FS_GROUP 100GiB 20GiB azure-obs "$LOCATOR"
    ```

    ```{note}
    `weka fs download` only works with a bucket added as `--site local`, which is how you added **azure-obs** in Part 5.
    ```

    ```{tip}
    If there is not enough free SSD capacity, another file system is probably using all of it. In a lab, you can shrink that one with `weka fs update <name> --total-capacity <smaller-size>`. The new size must still fit the data already in it.
    ```

4.  Check that **restored-fs** is in the list.

    ```bash
    weka fs
    ```

5.  Follow the background download.

    ```bash
    weka cluster task
    ```

## Check the data

1.  On an AWS client, set the address of a backend in the AWS cluster.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    WEKA_BACKEND="192.0.2.20"
    ```

2.  Mount the restored file system.

    ```bash
    sudo mkdir -p /mnt/restored
    sudo mount -t wekafs $WEKA_BACKEND/restored-fs /mnt/restored
    ```

3.  Take the md5sums again and compare them with the ones you saved in Part 3. They should be identical.

    ```bash
    cd /mnt/restored
    md5sum *
    ```

```{tip}
You do not need to wait for a full copy before using the file system. WEKA fetches the metadata in the background, and reads file data from the object store when you open a file.
```
