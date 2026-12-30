# Query the REST API

```{div} eyebrow part-3 of-3
Monitoring Lab · Part 3 of 3
```

Use the REST API to feed WEKA data into your own dashboards and scripts. You will log in, get a token, and ask the cluster the same questions as before.

```{admonition} Before you start
:class: tip

- The load from Part 1, still running
- A machine with `bash`, `curl` and `python3` that can reach port 14000 on a backend
```

## Log in

1.  Set the name or IP address of any backend.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    WEKA_BACKEND="backend-1"
    ```

2.  Paste these two helper functions as they are. The first asks for your login and saves a token. The second sends a request with that token and prints the answer.

    ```bash
    WEKA_API="https://$WEKA_BACKEND:14000/api/v2"

    weka_login() {
      local user pass
      read -rp "WEKA user: " user
      read -rsp "Password: " pass; echo
      TOKEN=$(printf '%s\n%s' "$user" "$pass" \
        | python3 -c 'import json,sys; u,p=sys.stdin.read().split("\n",1); print(json.dumps({"username":u,"password":p}))' \
        | curl -sk "$WEKA_API/login" -H "Content-Type: application/json" -d @- \
        | python3 -c 'import json,sys; d=json.load(sys.stdin)["data"]; d=d[0] if isinstance(d,list) else d; print(d["access_token"])')
      [ -n "$TOKEN" ] && echo "Logged in"
    }

    weka_get() {
      curl -sk -H "Authorization: Bearer $TOKEN" "$WEKA_API/$1" | python3 -m json.tool
    }
    ```

    ```{warning}
    `curl -k` accepts any certificate, which is only suitable for a lab. In production, install your own certificate on the cluster and remove `-k`.
    ```

3.  Log in. Your password is not shown or saved in your shell history.

    ```bash
    weka_login
    ```

    ```{note}
    The token works for five minutes. If a request stops working, run `weka_login` again.
    ```

## Ask the cluster questions

1.  Get the overall status, like `weka status`.

    ```bash
    weka_get cluster
    ```

2.  List the processes, drives and file systems.

    ```bash
    weka_get processes
    weka_get drives
    weka_get fileSystems
    ```

3.  List the alerts, then the ten latest events.

    ```bash
    weka_get alerts
    weka_get "events?num_results=10"
    ```

4.  Get the statistics: first past, then live.

    ```bash
    weka_get stats
    weka_get stats/realtime
    ```

5.  See everything else the API can do. Open `https://<backend>:14000/api/v2/docs` in a browser, or use the [public API reference](https://api.docs.weka.io/).

## Build a tiny monitor

1.  Turn the live statistics into one line for the whole cluster, updated every two seconds. Press **Ctrl+C** to stop.

    ```bash
    while true; do
      weka_get stats/realtime | python3 -c '
    import json, sys
    rows = json.load(sys.stdin)["data"]
    total = lambda key: sum(row.get(key) or 0 for row in rows)
    print("read %8.1f MiB/s   write %8.1f MiB/s   %8d ops/s" % (
        total("read_bytes_per_second") / 2**20,
        total("write_bytes_per_second") / 2**20,
        total("ops_per_second")))' || break
      sleep 2
    done
    ```

2.  With the monitor running, stop the load from Part 1 with **Ctrl+C** in its terminal. Watch the numbers drop.

```{tip}
For a script that runs all the time, create a long-lived token in the GUI instead of saving a password. Open the user menu and select **API Token**.
```

## Clean up

1.  On the client, delete the test file. `WEKA_MOUNT` is the value from Part 1.

    ```{code-block} bash
    :caption: Your values: edit these, and set them again in any new terminal
    :class: your-values

    WEKA_MOUNT="/mnt/weka"
    ```

    ```bash
    rm -r $WEKA_MOUNT/monitor-lab
    ```

2.  On the machine you used for the API, forget the token.

    ```bash
    unset TOKEN
    ```
