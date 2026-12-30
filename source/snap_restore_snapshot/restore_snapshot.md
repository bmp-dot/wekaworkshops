# Restore Snapshot

```{div} eyebrow part-6 of-6
Snap2Obj Lab · Part 6 of 6
```

You will run `weka fs download` to restore the file system to another WEKA cluster in a completely different cloud provider.

## What happens during a restore

- The file system is created immediately.
- A background prefetcher fetches the metadata first, so the tree becomes browsable right away.
- File data is downloaded on demand when accessed, or proactively if you choose to prefetch.

```{tip}
You do not need to wait for a full bulk data restore. End users can access their data immediately.
```
