# Create WEKA Azure Cluster

```{div} eyebrow part-1 of-6
Snap2Obj Lab · Part 1 of 6
```

You will create the cluster with [WEKA CDM](https://cloud.weka.io) (Cloud Deployment Manager). It generates a Terraform file, which you then apply to build the cluster.

```{admonition} Before you start
:class: tip

- Admin access in Azure
- A resource group created in Azure. If using the WEKA lab, use **East-US**
- WEKA CDM access
- Experience with Terraform
```

## Generate the config in CDM

1.  In [WEKA CDM](https://cloud.weka.io), choose **Azure**.

    ```{image} ./images/cdm.png
    :class: zoomable
    :alt: WEKA CDM cloud provider selection
    ```

2.  On the **Basic Configuration** page, fill out the required fields that don't have defaults:

    - Cluster Name
    - Subscription ID
    - Deployment Resource Group Name
    - Vnet Resource Group Name

    ```{image} ./images/cdm_basic.png
    :class: zoomable
    :alt: CDM Basic Configuration page
    ```

3.  On the **Network Configuration** page:

    - Change "Create Vnet and Subnet" to **Yes**
    - Change "Assign Public IP" to **Yes**

    ```{note}
    We are assigning a public IP in the lab so we can connect remotely.
    ```

    ```{image} ./images/cdm_network.png
    :class: zoomable
    :alt: CDM Network Configuration page
    ```

4.  On the **Security Configuration** page:

    - Change "Create Network Security Group" to **Yes**
    - On "Allowable CIDR for TCP Port 22 Access", add **0.0.0.0/0**
    - On "Allowable CIDR for TCP Port 14000 Access", add **0.0.0.0/0**

    ```{warning}
    We are using 0.0.0.0/0 in the lab so we can connect remotely. In a production deployment, set these to valid ranges.
    ```

    ```{image} ./images/cdm_security.png
    :class: zoomable
    :alt: CDM Security Configuration page
    ```

5.  On the **Clients** page:

    - Change "Deploy WEKA stateless clients" to **Yes**
    - Set "Number of Clients" to **3**
    - Change "Machine Type of Clients" to **Standard_D4s_v3**

    ```{image} ./images/cdm_clients.png
    :class: zoomable
    :alt: CDM Clients page
    ```

6.  On the right-hand side, download the generated Terraform file.

    ```{image} ./images/tf_download.png
    :class: zoomable
    :alt: Terraform file download in CDM
    ```

## Create the cluster

1.  From the folder with your Terraform file, initialize and apply it.

    ```bash
    terraform init
    terraform apply
    ```

    You should get output similar to this:

    ```{image} ./images/tf_output.png
    :class: bordered
    :alt: Terraform apply output
    ```

2.  Retrieve your WEKA admin password from the Azure Key Vault. Go to the newly created Key Vault, then **Objects → Secrets → weka password → current version → Show secret value**.

    ```{image} ./images/weka_secret.png
    :class: zoomable
    :alt: WEKA admin password secret
    ```
