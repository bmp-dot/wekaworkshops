---
hide-toc: true
---

```{title} WEKA: Workshops
```

```{toctree}
:maxdepth: 2
:caption: Snap2Obj Lab
:hidden:

snap_create_azure_cluster/create_azure_cluster
snap_connect_azure_obj/connect_azure_obj
snap_create_snapshot/create_snapshot
snap_create_aws_cluster/create_aws_cluster
snap_connect_aws_obj/connect_aws_obj
snap_restore_snapshot/restore_snapshot
Tier Data (Optional) <snap_tier_data/tier_data>
```

```{toctree}
:maxdepth: 2
:caption: Grafana Lab
:hidden:

grafana_overview/grafana_overview
grafana_lab/grafana_lab
```

```{toctree}
:maxdepth: 2
:caption: S3 Lab
:hidden:

s3_create_cluster/create_s3_cluster
s3_create_bucket/create_bucket
s3_benchmark/benchmark_s3
```

```{toctree}
:maxdepth: 2
:caption: NFS Lab
:hidden:

nfs_create_cluster/create_nfs_cluster
nfs_mount/mount_nfs
nfs_test/test_nfs
```

(welcome)=

```{rst-class} landing
```

# WEKA Workshops

:::::{container} hero

```{raw} html
<svg class="hero-art" viewBox="0 0 640 400" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
  <g><path d="M60 -40h90v70l330 330v80h-60L60 80z"/></g>
  <g><path d="M260 -40h90v70l330 330v80h-60L260 80z"/></g>
  <g><path d="M470 -40h230v230z"/></g>
</svg>
```

{.hero-title}
Break it here.\
Not in production.

{.hero-tagline}
Hands-on WEKA labs with real clusters, real clouds and real commands.

:::::

::::::{grid} 1 1 2 2
:gutter: 4

:::::{grid-item}

```{button-ref} snap_create_azure_cluster/create_azure_cluster
:ref-type: doc
:class: lab-start

Start the Snap2Obj lab
```

::::{card}
:class-card: lab-card

```{raw} html
<svg class="lab-art" viewBox="0 0 900 190" role="img" aria-label="A snapshot moves from a WEKA cluster on Azure, through an object store, to a WEKA cluster on AWS">
  <path class="wire" d="M250 85H650"/>
  <g class="packets"><rect x="-8" y="77" width="16" height="16" rx="3"/><rect x="-8" y="77" width="16" height="16" rx="3"/><rect x="-8" y="77" width="16" height="16" rx="3"/></g>
  <g class="node"><rect x="90" y="35" width="160" height="28" rx="6"/><rect x="90" y="71" width="160" height="28" rx="6"/><rect x="90" y="107" width="160" height="28" rx="6"/><circle cx="108" cy="49" r="4"/><circle cx="108" cy="85" r="4"/><circle cx="108" cy="121" r="4"/></g>
  <g class="node"><path d="M395 50v70c0 11 25 20 55 20s55-9 55-20V50"/><ellipse cx="450" cy="50" rx="55" ry="19"/><path class="line" d="M395 85c0 11 25 20 55 20s55-9 55-20"/></g>
  <g class="node"><rect x="650" y="35" width="160" height="28" rx="6"/><rect x="650" y="71" width="160" height="28" rx="6"/><rect x="650" y="107" width="160" height="28" rx="6"/><circle cx="668" cy="49" r="4"/><circle cx="668" cy="85" r="4"/><circle cx="668" cy="121" r="4"/></g>
  <text x="170" y="172">WEKA on Azure</text><text x="450" y="172">Object store</text><text x="730" y="172">WEKA on AWS</text>
</svg>
```

{.lab-title}
Snap2Obj: move a file system between clouds

Snapshot a live file system on Azure, push it to object storage, and bring it back on a new cluster in AWS.

{.lab-steps}
1. {doc}`snap_create_azure_cluster/create_azure_cluster`
2. {doc}`snap_connect_azure_obj/connect_azure_obj`
3. {doc}`snap_create_snapshot/create_snapshot`
4. {doc}`snap_create_aws_cluster/create_aws_cluster`
5. {doc}`snap_connect_aws_obj/connect_aws_obj`
6. {doc}`snap_restore_snapshot/restore_snapshot`
7. {doc}`Tier Data (Optional) <snap_tier_data/tier_data>`

::::

:::::

:::::{grid-item}

```{button-ref} grafana_overview/grafana_overview
:ref-type: doc
:class: lab-start

Start the Grafana lab
```

::::{card}
:class-card: lab-card

```{raw} html
<svg class="lab-art" viewBox="0 0 900 190" aria-hidden="true">
  <path class="gridline" d="M0 45H900M0 95H900M0 145H900"/>
  <path class="area" d="M0 140L60 128L120 134L180 100L240 112L300 78L360 92L420 60L480 104L540 88L600 48L660 70L720 38L780 62L840 30L900 44V190H0z"/>
  <path class="series" pathLength="1" d="M0 140L60 128L120 134L180 100L240 112L300 78L360 92L420 60L480 104L540 88L600 48L660 70L720 38L780 62L840 30L900 44"/>
</svg>
```

{.lab-title}
Grafana: see what your cluster is really doing

Follow the metrics out of the cluster, then write your own queries against them.

{.lab-steps}
1. {doc}`grafana_overview/grafana_overview`
2. {doc}`grafana_lab/grafana_lab`

::::

:::::

:::::{grid-item}

```{button-ref} s3_create_cluster/create_s3_cluster
:ref-type: doc
:class: lab-start

Start the S3 lab
```

::::{card}
:class-card: lab-card

```{raw} html
<svg class="lab-art" viewBox="0 0 900 190" role="img" aria-label="An S3 client sends objects over HTTPS to a bucket on WEKA">
  <path class="wire" d="M250 85H650"/>
  <g class="packets"><rect x="-8" y="77" width="16" height="16" rx="3"/><rect x="-8" y="77" width="16" height="16" rx="3"/><rect x="-8" y="77" width="16" height="16" rx="3"/></g>
  <g class="node"><rect x="90" y="35" width="160" height="100" rx="8"/><path class="line" d="M90 59H250M112 80l14 12-14 12M136 106h30"/><circle cx="106" cy="47" r="4"/></g>
  <g class="node"><path d="M650 50l18 74c4 10 28 16 62 16s58-6 62-16l18-74"/><ellipse cx="730" cy="50" rx="80" ry="17"/></g>
  <text x="170" y="172">S3 client</text><text x="730" y="172">WEKA bucket</text>
</svg>
```

{.lab-title}
S3: serve objects from your file system

Turn on the S3 service, share a bucket, and see how fast it goes.

{.lab-steps}
1. {doc}`s3_create_cluster/create_s3_cluster`
2. {doc}`s3_create_bucket/create_bucket`
3. {doc}`s3_benchmark/benchmark_s3`

::::

:::::

:::::{grid-item}

```{button-ref} nfs_create_cluster/create_nfs_cluster
:ref-type: doc
:class: lab-start

Start the NFS lab
```

::::{card}
:class-card: lab-card

```{raw} html
<svg class="lab-art" viewBox="0 0 900 190" role="img" aria-label="An NFS client reaches a group of WEKA servers through a floating IP">
  <path class="wire" d="M250 85H650"/>
  <g class="packets"><rect x="-8" y="77" width="16" height="16" rx="3"/><rect x="-8" y="77" width="16" height="16" rx="3"/><rect x="-8" y="77" width="16" height="16" rx="3"/></g>
  <g class="node"><path d="M90 50h55l14 16h91v69H90z"/><path class="line" d="M90 82H250"/></g>
  <g class="node"><rect x="650" y="35" width="160" height="28" rx="6"/><rect x="650" y="71" width="160" height="28" rx="6"/><rect x="650" y="107" width="160" height="28" rx="6"/><circle cx="668" cy="49" r="4"/><circle cx="668" cy="85" r="4"/><circle cx="668" cy="121" r="4"/></g>
  <text x="170" y="172">NFS client</text><text x="730" y="172">WEKA servers</text>
</svg>
```

{.lab-title}
NFS: mount WEKA without a client

Turn on the NFS service, mount it from plain Linux, then fail a server and keep writing.

{.lab-steps}
1. {doc}`nfs_create_cluster/create_nfs_cluster`
2. {doc}`nfs_mount/mount_nfs`
3. {doc}`nfs_test/test_nfs`

::::

:::::

::::::
