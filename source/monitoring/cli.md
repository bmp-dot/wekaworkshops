# Investigate from the Command Line

```{div} eyebrow part-2 of-3
Monitoring Lab · Part 2 of 3
```

The CLI shows the same information as the GUI, and it works over SSH and in scripts. Keep the load from Part 1 running, and run these commands on a backend.

## Check the cluster's health

1.  Log in.

    ```bash
    weka user login
    ```

2.  Get the overall status.

    ```bash
    weka status
    ```

3.  List anything that needs attention.

    ```bash
    weka alerts
    ```

4.  Alerts come with a suggested fix. Look up the ones you have, or any others you are curious about.

    ```bash
    weka alerts describe
    ```

5.  Check the parts of the cluster: its processes, drives and file systems. Processes should be **UP** and drives **ACTIVE**.

    ```bash
    weka cluster process
    weka cluster drive
    weka fs
    ```

## Watch live performance

1.  Show every process, updated live. Press **Ctrl+C** to stop.

    ```bash
    watch weka stats realtime
    ```

2.  Put the busiest processors at the top. The minus sign means highest first.

    ```bash
    watch weka stats realtime -s -cpu
    ```

    ::::{div} ver v60
    You can also show just one type of process: `frontend`, `compute`, `drives` or `management`.

    ```bash
    watch weka stats realtime --role frontend
    ```
    ::::

## Look at past statistics

Apart from the live view, statistics are averaged over one minute.

1.  See what you can ask for.

    ::::{div} ver v50 v51
    This lists every statistic, with its category.

    ```bash
    weka stats list-types
    ```
    ::::

    ::::{div} ver v60
    This lists the categories.

    ```bash
    weka stats categories
    ```
    ::::

2.  Show the last minute of operations, processor and drive statistics.

    ```bash
    weka stats --category ops --interval 60
    weka stats --category cpu --interval 60
    weka stats --category ssd --interval 60
    ```

3.  Show the last ten minutes, and leave out anything that is zero.

    ```bash
    weka stats --category ops --start-time -10m --interval 600 --no-zeros
    ```

4.  Find out what a statistic means.

    ::::{div} ver v50 v51
    ```bash
    weka stats list-types ops
    ```
    ::::

    ::::{div} ver v60
    ```bash
    weka stats types ops
    ```
    ::::

## Search the events

1.  Show events that are warnings or worse. The levels are `info`, `warning`, `minor`, `major` and `critical`.

    ```bash
    weka events --severity warning
    ```

2.  Show everything that happened to the drives in the last day.

    ::::{div} ver v50 v51
    ```bash
    weka events --severity info --start-time -1d --category-list Drive
    ```
    ::::

    ::::{div} ver v60
    ```bash
    weka events --severity info --start-time -1d --category Drive
    ```
    ::::

    An empty list is good news: nothing happened to your drives.

3.  Get the output as JSON, ready for a script.

    ::::{div} ver v50 v51
    ```bash
    weka events --severity warning --format json
    ```
    ::::

    ::::{div} ver v60
    ```bash
    weka events --severity warning --json
    ```
    ::::

## Mute an alert

Mute an alert when you already know about it, for example during maintenance. It comes back by itself when the time is up.

1.  Pick an alert type from the output of `weka alerts`. If you have no alerts, skip to Part 3.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    ALERT_TYPE="paste-an-alert-type-here"
    ```

2.  Mute it for ten minutes.

    ::::{div} ver v50
    ```bash
    weka alerts mute "$ALERT_TYPE" 10m
    ```
    ::::

    ::::{div} ver v51 v60
    ```bash
    weka alerts mute "$ALERT_TYPE" 10m --comment "Monitoring lab"
    ```
    ::::

3.  Check that it is hidden, then list it together with the muted ones.

    ```bash
    weka alerts
    weka alerts --muted
    ```

4.  Unmute it.

    ```bash
    weka alerts unmute "$ALERT_TYPE"
    ```
