# Share and Mount a File System

```{div} eyebrow part-2 of-3
NFS Lab · Part 2 of 3
```

The NFS service is running, but no client is allowed in yet. You will give one client access, mount the file system, and read the same file over NFS and WEKA.

## Allow your client

Run these on a WEKA backend.

1.  Set the file system to share and the client to allow.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    FS_NAME="default"      # file system to use
    CLIENT_IP="192.0.2.50"  # address of your NFS client
    ```

2.  Create a client group. Access is granted to groups, not to single machines.

    ```bash
    weka nfs client-group add lab-clients
    ```

3.  Add your client's IP address. `/32` means only that address.

    ```bash
    weka nfs rules add ip lab-clients $CLIENT_IP/32
    ```

4.  Give the group read and write access to the file system.

    ```bash
    weka nfs permission add $FS_NAME lab-clients \
      --permission-type rw \
      --squash none \
      --supported-versions v3,v4
    ```

    ```{warning}
    `--squash none` lets root on the client act as root on the file system. That keeps the lab simple, but in production use `--squash root`.
    ```

5.  Check the result.

    ```bash
    weka nfs permission
    ```

## Mount it

Run these on the client. It does not need any WEKA software.

1.  Install the standard NFS tools.

    ```bash
    if command -v apt-get >/dev/null; then
      sudo apt-get install -y nfs-common    # Ubuntu or Debian
    else
      sudo dnf install -y nfs-utils         # RHEL or Rocky
    fi
    ```

2.  Set the address to mount. Use one of your floating IPs.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    FLOATING_IP="192.0.2.101"
    FS_NAME="default"      # file system to use
    ```

3.  Mount the file system. The path is a slash followed by the file system name.

    ```bash
    sudo mkdir -p /mnt/nfs
    sudo mount -t nfs -o vers=4,proto=tcp,hard,nconnect=8 \
      $FLOATING_IP:/$FS_NAME /mnt/nfs
    ```

    ```{note}
    `hard` makes the client keep retrying if a server disappears, which you will need in Part 3. `nconnect` opens several connections for more speed. It needs Linux 5.3 or later, so leave it out on older systems.
    ```

4.  Check the mount.

    ```bash
    df -h /mnt/nfs
    ```

5.  Create a folder for the lab and write a file.

    ```bash
    sudo mkdir /mnt/nfs/nfs-lab
    sudo chown $(id -u):$(id -g) /mnt/nfs/nfs-lab
    echo "hello from NFS" > /mnt/nfs/nfs-lab/hello.txt
    cat /mnt/nfs/nfs-lab/hello.txt
    ```

## See the same file on WEKA

1.  Go to a machine that has the same file system mounted with the WEKA client, and set where it is mounted.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    WEKA_MOUNT="/mnt/weka"
    ```

2.  Read the file. There is no copy: both protocols share the data.

    ```bash
    sudo cat $WEKA_MOUNT/nfs-lab/hello.txt
    ```

3.  On a backend, list the connected NFS clients. You should see your client's address.

    ```bash
    weka nfs clients show
    ```

```{tip}
With many clients, create a DNS name that points to all the floating IPs and mount that instead. Clients then spread themselves across the servers. Set the record's TTL to 0 so addresses are not cached.
```
