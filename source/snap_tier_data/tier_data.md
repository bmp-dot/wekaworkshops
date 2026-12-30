# Tier Data to Object Storage

```{div} eyebrow part-extra of-1
Snap2Obj Lab · Optional extra
```

So far the object store has only held snapshots. WEKA can also use it for live data: files you use often stay on SSD, and older ones move to the object store. You will move a file off the SSD, then watch it come back when you read it.

```{admonition} Before you start
:class: tip

- The AWS cluster, with the **azure-obs** bucket connected in {doc}`Part 5 <../snap_connect_aws_obj/connect_aws_obj>`
- A client that already has a WEKA file system mounted
- 20 GiB of SSD capacity not assigned to any file system
```

```{note}
These commands use WEKA 5.1 syntax. In 6.0, use `--fs-group tiered` instead of the plain group name in `weka fs add`, and `--ssd-retention` instead of `--target-ssd-retention`.
```

## Create a tiered file system

Run these on a WEKA backend.

1.  Check that the **azure-obs** bucket is connected.

    ```bash
    weka fs tier s3
    ```

2.  Create a file system group with a tiering policy. New data is copied to the object store after 1 hour, and WEKA aims to keep the SSD copy for 3 hours.

    ```bash
    # start-demote can be at most one third of target-ssd-retention
    weka fs group add tiered \
      --target-ssd-retention=3h \
      --start-demote=1h
    ```

3.  Create a file system in that group. It offers 100 GiB of space but uses only 20 GiB of SSD. The object store holds the rest.

    ```bash
    weka fs add tiered-fs tiered 100GiB \
      --obs-name azure-obs \
      --ssd-capacity 20GiB
    ```

    ```{tip}
    If there is not enough free SSD capacity, another file system is probably using all of it. In a lab, you can shrink that one with `weka fs update <name> --total-capacity <smaller-size>`. The new size must still fit the data already in it.
    ```

4.  Check which bucket each file system uses.

    ```bash
    weka fs -o name,id,stores
    ```

## Write a test file

Run the rest of the lab on the client.

1.  Mount the new file system.

    ```bash
    sudo mkdir -p /mnt/tiered
    sudo mount -t wekafs <backend-address>/tiered-fs /mnt/tiered
    sudo chmod 777 /mnt/tiered
    ```

2.  Write a 1 GiB file and save its checksum.

    ```bash
    dd if=/dev/urandom of=/mnt/tiered/testfile bs=1M count=1024
    md5sum /mnt/tiered/testfile | tee ~/before.md5
    ```

3.  Log in, then check where the file is stored. All of it should be under **SSD (write-cache)**, with nothing in object storage yet.

    ```bash
    weka user login
    weka fs tier location /mnt/tiered/testfile
    ```

## Move it to the object store and back

1.  Release the file from the SSD. This moves it now, without waiting for the policy.

    ```bash
    weka fs tier release /mnt/tiered/testfile
    ```

2.  Check the location again. Repeat until both SSD columns show **0 B** and the full size is under object storage. The time depends on your connection to the object store.

    ```bash
    weka fs tier location /mnt/tiered/testfile
    ```

3.  The file still looks normal, because its name, size and other metadata stay on the SSD.

    ```bash
    ls -lh /mnt/tiered/testfile
    ```

4.  Clear the client's memory cache so the next read has to come from WEKA, then compare the checksum. You should see **OK**.

    ```bash
    sync; echo 3 | sudo tee /proc/sys/vm/drop_caches
    time md5sum -c ~/before.md5
    ```

5.  Check the location one last time. The file is back on the SSD under **read-cache**, and the object store still has its copy.

    ```bash
    weka fs tier location /mnt/tiered/testfile
    ```

## Clean up

1.  On the client, unmount the file system.

    ```bash
    sudo umount /mnt/tiered
    ```

2.  On a WEKA backend, delete the file system and its objects, then the group.

    ```{warning}
    This permanently deletes everything in **tiered-fs**. Check the name before you run it.
    ```

    ```bash
    weka fs remove tiered-fs --purge-from-obs
    weka fs group remove tiered
    ```
