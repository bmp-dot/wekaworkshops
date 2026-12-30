# Watch the Cluster in the GUI

```{div} eyebrow part-1 of-3
Monitoring Lab · Part 1 of 3
```

You will put some load on a cluster, then watch it three ways: in the GUI, from the command line, and through the REST API. Start with the GUI, which gives you the whole picture at a glance.

```{admonition} Before you start
:class: tip

- A running WEKA cluster, and a login with cluster admin access
- A Linux client with a WEKA file system mounted, and about 5 GB free on it
- Port 14000 open from your computer to the backends
```

## Start some load

An idle cluster has nothing to show, so give it work to do. Run these on the client.

1.  Install [elbencho](https://github.com/breuner/elbencho). Skip this if you have it from another lab.

    ```bash
    RELEASE=https://github.com/breuner/elbencho/releases/latest/download
    curl -LO $RELEASE/elbencho-static-x86_64.tar.gz
    tar -xzf elbencho-static-x86_64.tar.gz
    sudo install elbencho /usr/local/bin/
    ```

2.  Set where the WEKA file system is mounted.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    WEKA_MOUNT="/mnt/weka"
    ```

3.  Create a folder and a 4 GiB test file.

    ```bash
    sudo mkdir -p $WEKA_MOUNT/monitor-lab
    sudo chown $(id -u):$(id -g) $WEKA_MOUNT/monitor-lab
    elbencho --write --direct --threads 8 --size 4g --block 1m \
      $WEKA_MOUNT/monitor-lab/load
    ```

4.  Read and write the file for an hour, with 70% reads. Leave this running and use other terminals for the rest of the lab.

    ```bash
    elbencho --write --rwmixpct 70 --direct --threads 8 --size 4g --block 1m \
      --infloop --timelimit 3600 $WEKA_MOUNT/monitor-lab/load
    ```

    ```{tip}
    It stops by itself after an hour. If you need longer, run it again. Press **Ctrl+C** to stop it early.
    ```

## Read the dashboard

1.  In a browser, go to `https://<backend>:14000` and sign in. Any backend works. Your browser may warn about the certificate, because a new cluster creates its own.

2.  Look at the system dashboard, which opens first. Find these widgets:

    ::::{div} ver v50 v51
    | Widget | What it tells you |
    | --- | --- |
    | **Cluster Protection and Availability** | Whether your data is fully protected. You want **OK**. |
    | **R/W Throughput** | Throughput, operations and latency. Your load should show here. |
    | **Top Consumers** | The busiest backends and clients |
    | **Alerts** | Problems that need attention |
    | **Capacity** | What is provisioned and what is used |
    | **Core Usage** | How busy the cores are |
    | **Hardware** | Active and total hardware components |

    To come back to it later, select **Monitor > System Dashboard**.
    ::::

    ::::{div} ver v60
    | Widget | What it tells you |
    | --- | --- |
    | **Cluster Protection** | Whether your data is fully protected. You want **Fully Protected**. |
    | **Throughput** and **IOPS** | Current reads and writes. Your load should show here. |
    | **Top Active** | The busiest backends and clients |
    | **Active Alerts** | Problems that need attention |
    | **Capacity** | What is provisioned and what is used |
    | **Performance** | Throughput, IOPS and latency over the last hour, day or week |
    | **Inventory** | Active and total servers and drives |

    To come back to it later, select **Monitor**.
    ::::

3.  Find the client that is running your load. On a busy cluster, this is the quickest way to see who is causing it.

    ::::{div} ver v50 v51
    Look in **Top Consumers**.
    ::::

    ::::{div} ver v60
    Look in **Top Active** and select the **Clients** tab.
    ::::

## Look back in time

1.  Go to **Investigate > Statistics** and load the **Driver** template, which shows traffic from WEKA clients.

    ::::{div} ver v50 v51
    You will find it under **Predefined Templates**.
    ::::

    ::::{div} ver v60
    You will find it under **Predefined Filters**.
    ::::

2.  In the **Last** line, select **Hour**. You should see the point where your load started.

3.  Add a chart of your own, such as one from the CPU category. The page holds up to five charts, so remove one first if it is full.

    ::::{div} ver v50 v51
    Select **+Add**, then pick a category and a statistic.
    ::::

    ::::{div} ver v60
    Select **Add**, pick a category and a statistic, then select **Add** again.
    ::::

4.  Go to **Investigate > Events**. This is the cluster's history: what happened, when, and who or what caused it.

5.  Select the filter icon on the **Severity** column and choose **Warning** to hide routine events.

## Optional: watch from anywhere

::::{div} ver v50
```{note}
NeuralMesh Observe is in the 5.1 and 6.0 documentation, but not in the 5.0 documentation. Check with your WEKA contact before relying on it with a 5.0 cluster.
```
::::

[NeuralMesh Observe](https://observe.weka.io) shows all your clusters in one place, keeps up to 12 months of history, and can send alerts to Slack, PagerDuty, email or webhooks. It is included with WEKA. You need a support.weka.io account, and the cluster needs internet access.

1.  On a backend, check whether the cluster sends its monitoring data to WEKA.

    ```bash
    weka cloud status
    ```

2.  If it does not, and your organization allows it, turn it on.

    ```{important}
    This sends statistics, events, alerts and usage data to WEKA. It does not send file names, file contents or passwords.
    ```

    ```bash
    weka cloud enable
    ```

3.  Sign in to Observe and check that your cluster appears. The first data can take a while to arrive.
