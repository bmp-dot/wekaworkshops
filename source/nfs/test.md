# Test Speed and Failover

```{div} eyebrow part-3 of-3
NFS Lab · Part 3 of 3
```

You will measure NFS throughput with [elbencho](https://github.com/breuner/elbencho), then stop a server while the client is writing.

```{admonition} Before you start
:class: tip

- The NFS mount from Part 2
- About 14 GB of free space in the file system you mounted
```

## Measure throughput

Run these on the NFS client.

1.  Install elbencho. Skip this if you have it from the S3 lab.

    ```bash
    RELEASE=https://github.com/breuner/elbencho/releases/latest/download
    curl -LO $RELEASE/elbencho-static-x86_64.tar.gz
    tar -xzf elbencho-static-x86_64.tar.gz
    sudo install elbencho /usr/local/bin/
    ```

2.  Write large files. This uses 16 threads with 50 files of 16 MiB each, about 12.5 GiB in total. `--direct` skips the client's memory cache, so you measure WEKA and the network.

    ```bash
    mkdir -p /mnt/nfs/nfs-lab/bench
    elbencho --mkdirs --write --direct --threads 16 --dirs 1 --files 50 \
      --size 16m --block 1m /mnt/nfs/nfs-lab/bench
    ```

3.  Read them back, then compare the **Throughput MiB/s** lines.

    ```bash
    elbencho --read --direct --threads 16 --dirs 1 --files 50 \
      --size 16m --block 1m /mnt/nfs/nfs-lab/bench
    ```

    ```{note}
    All of this traffic goes through one floating IP, so one server. For more speed, mount other clients through the other floating IPs.
    ```

## Fail a server

```{warning}
This stops a frontend container. Anything else using that container, such as S3 or a WEKA mount on that server, is interrupted too. Only do this on a lab cluster.
```

1.  On the client, write the time to a file every second. Leave this running.

    ```bash
    while true; do
      date | tee -a /mnt/nfs/nfs-lab/heartbeat.txt
      sleep 1
    done
    ```

2.  On a backend, find the container that holds the floating IP you mounted. Use Part 1's container list to match its ID to a server.

    ```bash
    weka nfs interface-group assignment
    ```

3.  Open a second terminal to a **different** backend. You will use it to watch the cluster while the first server is down.

    ```bash
    watch weka nfs interface-group assignment
    ```

4.  On the server that holds your floating IP, stop the frontend container.

    ```bash
    weka local stop frontend0
    ```

5.  Watch both terminals. The floating IP moves to another server, and the client's output pauses, then carries on. You did not have to remount anything.

6.  Stop the loop on the client with **Ctrl+C**, then look for the pause. A gap between two times is how long the failover took.

    ```bash
    cat /mnt/nfs/nfs-lab/heartbeat.txt
    ```

7.  Start the container again, and check that it returns to **UP**.

    ```bash
    weka local start frontend0
    weka cluster container --backends -o id,hostname,container,status
    ```

## Clean up

1.  On the client, delete the lab files and unmount.

    ```bash
    rm -r /mnt/nfs/nfs-lab
    sudo umount /mnt/nfs
    ```

2.  On a backend, set the same values as in Part 2.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    FS_NAME="default"      # file system to use
    CLIENT_IP="192.0.2.50"  # address of your NFS client
    ```

3.  Remove the client's access.

    ```bash
    weka nfs permission remove $FS_NAME lab-clients
    weka nfs rules remove ip lab-clients $CLIENT_IP/32
    weka nfs client-group remove lab-clients
    ```

4.  Remove the interface group. This stops NFS for every client that uses it.

    ```bash
    weka nfs interface-group remove nfs-lab
    ```

    ```{note}
    Leave `.config_fs` in place. Other protocols may be using it.
    ```
