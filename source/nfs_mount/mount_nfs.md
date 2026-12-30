# Share and Mount a File System

```{div} eyebrow part-2 of-3
NFS Lab · Part 2 of 3
```

The NFS service is running, but no client is allowed in yet. You will give one client access, mount the file system, and read the same file over NFS and WEKA.

## Allow your client

Run these on a WEKA backend.

1.  Create a client group. Access is granted to groups, not to single machines.

    ```bash
    weka nfs client-group add lab-clients
    ```

2.  Add your client's IP address. `/32` means only that address.

    ```bash
    weka nfs rules add ip lab-clients <client-ip>/32
    ```

3.  Give the group read and write access to the **default** file system.

    ```bash
    weka nfs permission add default lab-clients \
      --permission-type rw \
      --squash none \
      --supported-versions v3,v4
    ```

    ```{warning}
    `--squash none` lets root on the client act as root on the file system. That keeps the lab simple, but in production use `--squash root`.
    ```

4.  Check the result.

    ```bash
    weka nfs permission
    ```

## Mount it

Run these on the client. It does not need any WEKA software.

1.  Install the standard NFS tools.

    ```bash
    sudo apt install -y nfs-common   # Ubuntu or Debian
    sudo dnf install -y nfs-utils    # RHEL or Rocky
    ```

2.  Mount the file system, using one of your floating IPs. The path is a slash followed by the file system name.

    ```bash
    sudo mkdir -p /mnt/nfs
    sudo mount -t nfs -o vers=4,proto=tcp,hard,nconnect=8 \
      <floating-ip>:/default /mnt/nfs
    ```

    ```{note}
    `hard` makes the client keep retrying if a server disappears, which you will need in Part 3. `nconnect` opens several connections for more speed. It needs Linux 5.3 or later, so leave it out on older systems.
    ```

3.  Check the mount.

    ```bash
    df -h /mnt/nfs
    ```

4.  Create a folder for the lab and write a file.

    ```bash
    sudo mkdir /mnt/nfs/nfs-lab
    sudo chown $(id -u):$(id -g) /mnt/nfs/nfs-lab
    echo "hello from NFS" > /mnt/nfs/nfs-lab/hello.txt
    cat /mnt/nfs/nfs-lab/hello.txt
    ```

## See the same file on WEKA

1.  On a machine that has the **default** file system mounted with the WEKA client at `/mnt/weka`, read the file. There is no copy: both protocols share the data.

    ```bash
    sudo cat /mnt/weka/nfs-lab/hello.txt
    ```

2.  On a backend, list the connected NFS clients. You should see your client's address.

    ```bash
    weka nfs clients show
    ```

```{tip}
With many clients, create a DNS name that points to all the floating IPs and mount that instead. Clients then spread themselves across the servers. Set the record's TTL to 0 so addresses are not cached.
```
