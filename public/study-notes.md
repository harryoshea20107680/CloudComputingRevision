# Cloud Computing 1
## Exam-focused study notes
Prepared from the 15 PDFs in your GitHub lecture archive, the O'Reilly DevOps article and all four linked IBM video transcripts. Repeated slides are consolidated. Page references below refer to PDF pages, not slide labels.

**Assessment:** worth 40% of the module. The sample specifies **16 MCQs x 4 marks = 64%**, plus **short questions = 36%**. Practise explaining a mechanism and its benefit, as well as recognising service names.

### 1. Start here: worked sample answers
**What is an SQS dead-letter queue?** A DLQ holds messages that repeatedly fail processing after the configured receive-attempt threshold. It isolates problematic messages so other work can continue, and lets developers inspect, fix and later redrive failed messages. It does not repair messages automatically.

**What does Lambda@Edge do, and why use it?** It runs Lambda functions at AWS locations close to CloudFront viewers to modify requests or responses. Benefits include lower latency, less processing at the origin, automatic scaling and no server management. Uses include redirects, authentication checks, personalised content and header changes.

**Why use CloudFormation in the diagram?** The diagram shows one template creating development and production infrastructure containing load balancers and Auto Scaling groups. CloudFormation provisions this infrastructure repeatedly and consistently, handles dependencies and reduces manual errors. Templates can be version-controlled and parameterised for different environments; related resources are managed as a stack. Recreating the infrastructure also helps testing and disaster recovery.

| Sample MCQ | Best answer and reason |
| --- | --- |
| ELB successfully routes requests to EC2 instances: what must be in place? | **c. The instances' security group accepts traffic from the ELB's security group.** Backend instances can be in private subnets without public IP addresses. |
| Web application needs large-scale storage capacity and performance | **a. Amazon S3.** It provides scalable object storage for web assets. EBS would fit a requirement for an attached block device; Glacier fits archives; instance store fits temporary local data. |

**Short-answer pattern:** define the service or concept; explain how it works; give two benefits; connect them to the scenario. For a comparison, use the same criteria on both sides.

**Suggested revision order:** sample answers; SQS/SNS; HA and DR; storage/databases; Kubernetes; virtualisation; serverless/CDN; monitoring/DevOps; cloud foundations. This is a revision priority, not a prediction of the paper.

Source: Sample Questions, p.1; Module Outline, p.2. The sample contains no official answer key; answers above are reasoned from the course material.

<!-- PAGEBREAK -->
## 2. Cloud foundations and responsibilities
**Cloud computing:** on-demand network access to a shared pool of configurable resources that can be rapidly provisioned and released with little management effort. The three basic resources are **compute, storage and networking**.

| Five essential characteristics | Meaning |
| --- | --- |
| On-demand self-service | Users provision resources without waiting for provider staff. |
| Broad network access | Services are reachable over networks from different client devices. |
| Resource pooling | Provider resources serve multiple tenants, with logical isolation. |
| Rapid elasticity | Capacity expands and contracts with demand. |
| Measured service | Usage is monitored and metered, supporting pay-per-use billing. |

| Service model | Customer manages | Provider manages | Example |
| --- | --- | --- | --- |
| IaaS | Guest OS, middleware, applications, data and configuration | Physical infrastructure and virtualisation | EC2 |
| PaaS | Applications, data and application settings | Infrastructure, OS and platform/runtime | App Engine, Heroku |
| SaaS | User access, data use and permitted settings | The application and underlying stack | Gmail, Salesforce |

**Shared responsibility:** increasing managed-service use reduces infrastructure work; customers still control their data, permissions and application configuration. Cloud use alone does not make an application secure or highly available.

**Deployment models:** public = services offered to many customers; private = dedicated to one organisation, on-site or externally hosted; hybrid = connected private/public environments; community = shared by organisations with common requirements. A private cloud need not be physically on your premises.

**Related foundations:** grid computing combines distributed machines for a task; utility computing meters computing like a utility; virtualisation abstracts/pools hardware; SOA exposes reusable functions through service interfaces. Virtualisation alone lacks the self-service, automation and metering needed for a cloud.

**NaaS/SDN:** networking functions can be offered as services, e.g. NAT, firewall, VPN, load balancing and virtual networks. Software-defined networking separates control decisions from packet forwarding and enables programmable network configuration. Virtual switches connect VMs.

**Economics:** replace large upfront capital purchases with usage-based operating costs; gain faster provisioning, elasticity and global reach. Watch idle resources, overprovisioning, storage and data-transfer charges. Cloud is not automatically cheaper for every workload. Consumer challenges include latency, compatibility, security, regulation and vendor lock-in; providers must handle unpredictable capacity, SLAs and cost.

**Geography:** a Region is a geographic area containing multiple isolated AZs. An AZ comprises one or more data centres. Multi-AZ deployments reduce exposure to an AZ failure. Edge locations support low-latency content delivery; Local Zones extend selected regional services closer to users. Neither is simply another name for an AZ.

Source: Cloud Computing Concepts, pp.3-6, 12-55. Focus on the concepts rather than dated region counts or service lists.

<!-- PAGEBREAK -->
## 3. Virtualisation: explain the mechanism
**Hypervisor / VMM:** abstracts CPU, memory and I/O so multiple guest operating systems share a physical host. The lecture separates the hypervisor's kernel/resource-management functions from the VMM that presents virtual hardware and controls guest execution.

| Hypervisor | Where it runs | Typical use/examples |
| --- | --- | --- |
| Type 1 / bare-metal | Directly controls hardware | Server virtualisation; ESXi, Hyper-V |
| Type 2 / hosted | On a host operating system | Desktop/testing; VirtualBox, VMware Workstation |

**Benefits:** server consolidation; better utilisation; lower hardware/power/space costs; guest isolation; encapsulation into portable VM files; hardware abstraction. Isolation does not protect VMs from a common host failure.

**Why x86 was difficult:** an OS expects privileged hardware access. Traditionally the OS runs in ring 0 and applications in ring 3. Some sensitive x86 instructions did not trap when the guest was deprivileged, so simple trap-and-emulate was insufficient.

**Popek-Goldberg goals:** equivalence = guest behaves as on real hardware; resource control = VMM retains control; efficiency = most instructions execute directly.

| Technique | How it works | Guest changes / trade-off |
| --- | --- | --- |
| Full virtualisation using binary translation | Rewrites problematic guest-kernel instructions; safe instructions execute directly; translated blocks are cached | Unmodified guest; software translation overhead |
| Paravirtualisation | Guest cooperates using hypercalls instead of problematic operations | Modified/aware guest; reduced emulation overhead |
| Hardware-assisted virtualisation | Intel VT-x / AMD-V provide guest execution modes and controlled VM exits | Unmodified guest; hardware supports isolation and interception |

**Hardware flow:** guest runs; a configured intercepted operation causes a **VM exit**; the hypervisor handles it; **VM entry** resumes the guest. VMCS (Intel) and VMCB (AMD) hold execution state/control information. A guest can run at ring 0 in non-root/guest mode while the hypervisor remains in control. "Ring -1" is informal shorthand, not an extra numbered x86 privilege ring.

**Memory:** guest virtual address maps to guest physical address, then host/machine physical address. Shadow page tables let the hypervisor maintain a combined mapping in software. Intel **EPT** / AMD **NPT or RVI** support nested translation in hardware, reducing shadow-table maintenance. The TLB caches address translations.

**I/O:** an IOMMU maps device/DMA addresses and isolates device memory access, enabling device passthrough. Intel **VT-d** / AMD **AMD-Vi** concern I/O; VT-x / AMD-V concern CPU virtualisation. **SR-IOV** exposes multiple virtual functions of one physical device, such as a NIC.

**Accuracy trap:** modern systems mix techniques. KVM uses hardware-assisted virtualisation and can use paravirtualised virtio drivers; it is not simply a modified-guest-only hypervisor. Avoid memorising fixed overhead percentages as universal facts.

Sources: Virtualisation, pp.1-31; Virtualisation Summary, pp.1-3.

<!-- PAGEBREAK -->
## 4. Availability, scaling and traffic routing
**HA:** minimise downtime, usually through redundancy and automated recovery. **Fault tolerance:** keep functioning despite component failures. **Disaster recovery:** restore service and data after a major disruption. **Durability:** retain data without loss; this differs from being accessible right now.

**Availability (%) = uptime / total time x 100.** Annual permitted downtime = (1 - availability fraction) x 365 days. 99.9% allows about **8.76 hours/year**; 99.99% about **52.6 minutes**; 99.999% about **5.26 minutes**.

**Four design steps:** design for failure; use multiple AZs; build for scale; decouple components. Eliminate single points of failure in the database, networking and load-balancing layers, not only the web servers. Multi-Region adds regional resilience but also cost and complexity.

| Concept/service | What it does |
| --- | --- |
| Scalability | Ability to handle increased workload by adding capacity. |
| Elasticity | Adjust capacity up AND down as demand changes. |
| Vertical scaling | Increase/decrease one machine's CPU/RAM; scale up/down. |
| Horizontal scaling | Add/remove instances or replicas; scale out/in. |
| ELB | Distributes traffic across healthy targets; does not itself launch EC2 instances. |
| Auto Scaling group | Maintains desired instance capacity and replaces unhealthy instances; scaling policies adjust capacity within min/max settings. |
| CloudWatch | Supplies metrics/alarms that can trigger scaling or notifications. |

**Typical HA web app:** internet-facing ALB across public subnets; stateless application instances across private subnets in multiple AZs; RDS primary and standby in separate AZs; S3 for static assets; shared state in a database/cache. If private instances require internet egress, the lecture architecture uses a NAT gateway in each AZ with appropriate routing.

| Load balancer | Recognise it by |
| --- | --- |
| ALB | Layer 7; HTTP/HTTPS; host/path-based routing; web apps and microservices. |
| NLB | Layer 4; connection-level traffic; high throughput, low latency, static IPs. |
| Classic | Legacy product spanning request/connection-level features. |

**ELB features:** health checks identify unhealthy targets; cross-zone balancing distributes requests across zones; sticky sessions bind a client to a target; connection draining/deregistration delay lets in-flight work finish during removal. Proxy Protocol conveys original connection details for supported setups. Feature defaults depend on load-balancer type.

**Security rule to remember:** backend security groups allow the application/health-check ports from the ALB's security group. An internet-facing ALB does not require public IPs on its targets.

**Route 53:** DNS and health-based routing. Simple = basic record routing; weighted = allocate traffic shares; latency = lowest-latency region; geolocation = user location; geoproximity = resource geography with bias; failover = primary/secondary; multivalue = several healthy answers. **Elastic IP:** a static address that can be reassociated with replacement resources; this alone is not automated failover.

Sources: AWS HA Fault Tolerance, pp.2-26, 40-63; companion SNS/SQS Notes, pp.2-21.

<!-- PAGEBREAK -->
## 5. Disaster recovery, architecture and automation
**RTO = target maximum recovery time. RPO = target maximum data-loss window, measured in time.** If the latest recoverable backup is 30 minutes old, up to 30 minutes of changes may be lost. RPO is not the time taken to restore that backup.

| DR strategy | What is already running? | Recovery work / relative cost |
| --- | --- | --- |
| Backup and restore | Backups; little/no live recovery infrastructure | Provision and restore; lowest ongoing cost, usually longest recovery. |
| Pilot light | Essential core, typically replicated data/database | Start other tiers and scale; lower cost than a fully running standby. |
| Warm standby | Complete working application at reduced capacity | Redirect and scale; faster recovery, higher ongoing cost. |
| Multi-site active-active | Multiple sites actively serve traffic | Surviving sites absorb traffic; fastest recovery potential, highest complexity/cost. |

Moving down the table generally reduces recovery time while increasing cost. **RPO depends on backup frequency and replication behaviour**, not merely the strategy's name. Replication can copy corruption/deletions: it does not replace independent backups. Test recovery procedures.

| Six Well-Architected pillars | Exam explanation / example |
| --- | --- |
| Operational excellence | Run, monitor and improve systems; automate changes and learn from incidents. |
| Security | Protect data and systems: least privilege, MFA, encryption, traceability, defence in depth. |
| Reliability | Recover from failures and meet demand: redundancy, backups, scaling, recovery testing. |
| Performance efficiency | Select suitable compute/storage/database/network resources; measure and adapt. |
| Cost optimisation | Remove waste, right-size, scale to demand, choose appropriate pricing and storage. |
| Sustainability | Reduce resource and energy use while meeting workload needs. |

The framework provides questions and principles for architectural review. **Lenses** add domain-specific guidance; the **Well-Architected Tool** helps review workloads. It is not a single prescribed architecture.

**CloudFormation / infrastructure as code:** a declarative YAML/JSON **template** describes resources; a **stack** is a deployed collection of them. Reuse templates with parameters for development, test and production. Benefits: consistent environments, automated dependency handling, repeatability, reviewable/versioned changes and faster rebuilding. It provisions the design; it does not make a poorly designed application fault tolerant.

**Service distinctions:** CloudWatch monitors metrics/logs/alarms; CloudTrail records account/API activity for audit; AWS Config records/evaluates resource configurations; CloudFormation provisions infrastructure; Trusted Advisor provides recommendations.

**Ten recurring design principles:** scale; automate; treat resources as replaceable; loosely couple; choose managed services where appropriate; match database to workload; avoid single points of failure; optimise cost; cache; secure every layer.

Sources: AWS Well-Architected Framework, pp.2-38; Serverless Computing, pp.46-59; CloudFormation sample diagram. Definition of RTO/RPO is stated as an objective rather than a measured outcome.

<!-- PAGEBREAK -->
## 6. Messaging, loose coupling and microservices
**Loose coupling:** components depend on stable interfaces/intermediaries rather than specific server identities. They can change, fail or scale independently. A load balancer decouples endpoint selection; a queue also decouples when producer and consumer run.

**SOA:** self-contained services communicate through interfaces that hide implementation details. **Microservices:** small, independently deployable services organised around focused business capabilities/bounded contexts. Benefits: independent scaling, smaller changes and technology choice. Costs: network latency, distributed failure handling, consistency and monitoring complexity. SOA is not inherently monolithic.

**Stateless servers:** keep durable/session state outside replaceable instances, e.g. in a database or cache. This simplifies load balancing, failover and Auto Scaling. Stateless does not mean the whole application has no stored data.

| Feature | SQS | SNS |
| --- | --- | --- |
| Model | Durable work queue; send/receive | Publish/subscribe through a topic |
| Delivery | Consumers poll/pull | Push to subscriptions |
| Typical purpose | Buffer work for independent processing | Distribute an event to multiple subscribers |
| Multiple workers | Compete for messages from the same queue | Each matching subscription receives a copy |
| Examples | Background processing, burst buffering | Notifications; fan-out to SQS, Lambda, HTTP, email, SMS |

**SQS lifecycle:** producer sends; consumer receives; message becomes temporarily invisible; consumer processes and deletes it. If processing fails or deletion does not happen, visibility timeout expires and the message can be retried. Receiving is not deleting. Set/extend visibility timeout to cover processing; too short risks concurrent reprocessing, too long delays recovery.

**Standard queues:** at-least-once delivery, best-effort ordering, possible duplicates. **FIFO:** ordered within each message group, with deduplication; the slides call this "exactly-once processing". A failed consumer can still retry a business operation, so use **idempotency**: repeated processing has the same business effect as one successful attempt, e.g. deduplicate by order ID.

**DLQ:** configure a redrive policy and maxReceiveCount to isolate repeatedly unsuccessful messages. Investigate and redrive after fixing the cause. Moving a failed FIFO message aside can disrupt strict end-to-end ordering. **Short polling** samples servers and returns promptly; **long polling** waits for messages, reducing empty responses and request cost.

**Fan-out:** S3 upload event -> SNS topic -> separate SQS queues for thumbnail, mobile image and web image workers. Each consumer group gets its own copy and backlog. Several workers on ONE queue do not broadcast every message to every worker. SNS should not be treated as a durable work queue.

**RabbitMQ:** producer -> exchange -> bound queue -> consumer; AMQP commonly uses TCP 5672. **Direct** exchange matches routing key exactly; **fanout** sends to all bound queues; **topic** matches routing-key patterns; **headers** matches header attributes. Bindings define routing. RabbitMQ supports decoupling in OpenStack; CloudAMQP offers managed RabbitMQ. Amazon MQ provides managed brokers for existing broker/protocol-based applications; SQS/SNS use AWS messaging APIs.

Sources: AWS HA Fault Tolerance, pp.60-105; companion SNS/SQS Notes, pp.43-82; Serverless Computing, pp.60-63. The queue guarantees above include current AWS clarifications.

<!-- PAGEBREAK -->
## 7. Storage: choose by access pattern
| Service | Storage/access model | Choose it for / key trap |
| --- | --- | --- |
| S3 | Objects in buckets, accessed through APIs | Web assets, media, backups, data lakes; not an EC2 boot disk. |
| EBS | Persistent block volumes attached to EC2 | OS disks, filesystems, database disks; volume is AZ-scoped. |
| EFS | Shared elastic network filesystem, NFS | Linux instances needing concurrent access to shared files. |
| S3 Glacier classes | Object archive tiers | Infrequently accessed long-term data; retrieval speed varies by class. |
| EC2 instance store | Temporary local block storage | Scratch/cache data; lost on stop/termination or underlying failure. |

**Block versus object:** a block device permits changing blocks within a file; typical object storage replaces the object when its content changes. **IOPS** measures operations per second; **throughput** measures bytes per second; **latency** is delay per operation.

**EBS:** replicated within one AZ, not automatically across AZs. Snapshots provide point-in-time backups and can create new volumes. Volumes can outlive an instance, but termination behaviour depends on DeleteOnTermination. General-purpose SSD suits most workloads/boot disks; provisioned-IOPS SSD suits demanding databases; throughput HDD suits large sequential workloads; cold HDD suits infrequently accessed bulk data. HDD types are not boot volumes.

**EFS:** multiple clients mount one filesystem via mount targets. Regional EFS can support access across AZs; distinguish it from a single-instance block disk. **Durability is not availability:** retained data can temporarily be inaccessible.

| S3 class | Main trade-off |
| --- | --- |
| Standard | Frequent access, low latency. |
| Intelligent-Tiering | Automatically moves data between access tiers as usage changes. |
| Standard-IA | Infrequent access, rapid retrieval; lower storage cost plus retrieval charges. |
| One Zone-IA | One AZ; suitable for recreatable data rather than the only irreplaceable copy. |
| Glacier Instant Retrieval | Archived data with millisecond access. |
| Glacier Flexible Retrieval | Restore-based archive; minutes to hours depending on retrieval option. |
| Glacier Deep Archive | Lowest-cost long-term tier; hours to restore. |

**S3 features:** strong consistency for object writes/reads/listing; versioning preserves earlier versions and uses delete markers; lifecycle rules transition or expire objects; multipart upload improves parallel transfer and retries only failed parts; Transfer Acceleration uses edge infrastructure for transfers to S3. CloudFront instead serves content to viewers from caches.

**Access:** buckets are private by default; use IAM/bucket policies and least privilege. Presigned URLs grant time-limited access for a specific operation/object. CORS controls browser cross-origin access; it does not grant S3 permissions. New uploads have server-side encryption by default. Storage, requests, retrieval and outbound transfer can all affect costs.

**Deduplication:** store repeated content once and share references. **Copy-on-write:** share unchanged data until a write requires a separate version/block; useful for VM disks and snapshots. A snapshot dependent on the original storage is not a substitute for an independent backup.

Sources: AWS Storage, pp.1-52; Storage, pp.1-3. Historical Snowball/Snowmobile slides illustrate physically transporting bulk data; migration alternatives named in the deck include DataSync and Data Transfer Terminal.

<!-- PAGEBREAK -->
## 8. Databases and database scaling
**Managed database:** AWS handles much of provisioning, patching and backup infrastructure; you still choose settings, secure access and design efficient schemas/queries. Running a DB on EC2 gives more OS/database control and more administration.

| Service | Best match |
| --- | --- |
| RDS | Managed relational engines; SQL, joins, transactions and structured data. |
| Aurora | AWS relational database compatible with MySQL/PostgreSQL; resilient distributed storage. |
| DynamoDB | Managed key-value/document NoSQL; predictable key-based access at scale. |
| Redshift | Data warehouse; analytical SQL and parallel processing over large datasets. |
| ElastiCache | In-memory cache to reduce database load and latency. |
| DocumentDB | MongoDB-compatible document workloads. |
| Neptune | Graph relationships, recommendations, fraud detection. |
| Keyspaces | Cassandra-compatible wide-column workloads. |
| Timestream | Time-series data, e.g. IoT measurements and trends. |
| MemoryDB | Durable in-memory database; fast access with a durable transaction log. |

| RDS feature | Replication / purpose | Key distinction |
| --- | --- | --- |
| Multi-AZ DB instance with one standby | Synchronous replica in another AZ; automatic failover | Availability; standby does not serve reads. |
| Read replica | Asynchronous replication; offloads read traffic | Read scaling; may lag; can be promoted where supported. |
| RDS Proxy | Pools/reuses connections and helps handle failover/authentication | Protects DB from excessive connections; not a read replica. |

The standby rule above refers to the **single-standby deployment shown in the slides**. Other Multi-AZ cluster designs can have readable instances.

**Backups:** automated backups plus transaction logs enable point-in-time recovery within the retention window. Manual snapshots capture a chosen state and remain until deleted. HA replication, read replicas and backups solve different problems.

**Scaling:** vertical = larger DB instance; read replicas = distribute reads; sharding = partition data across databases to spread storage/write load. Aurora separates compute from a shared cluster volume, stores six copies across three AZs in the lecture design, and supports reader replicas. Aurora Serverless adjusts capacity for variable workloads.

**DynamoDB vocabulary:** table -> items -> attributes. A simple primary key is the partition key; a composite key adds a sort key, allowing several items with one partition-key value but different sort-key values. **Query** uses a partition-key value and optional sort-key condition; **Scan** examines all items in a table/index and can be costly.

**Partition design:** high-cardinality, evenly used keys distribute load. A few status values or one extremely popular key can create hot partitions. On-demand capacity charges per request and handles unpredictable traffic; provisioned capacity can use auto scaling. Adaptive capacity helps uneven partitions within limits; it does not make a poor key design unlimited.

**AWS DMS:** migrates/replicates database data. Homogeneous migration uses the same engine on both sides; a different engine can require schema conversion. Relational-versus-NoSQL scaling differences in the slides are tendencies, not absolute rules.

Sources: AWS Databses, pp.1-43; AWS HA Fault Tolerance, pp.27-39.

<!-- PAGEBREAK -->
## 9. Containers and Kubernetes
**VMs** virtualise hardware and include separate guest kernels. **Containers** isolate application processes while sharing the host kernel: usually lighter and quicker to start. They package code, runtime/user-space dependencies and configuration; they do not each boot a full guest OS. Portability still depends on compatible OS/CPU architecture.

**Docker:** client talks to daemon through an API. A Dockerfile describes how to build an **image**; a **container** is an instance of an image; a registry stores images. Image consistency helps development, testing and production match. A Kubernetes manifest describes deployment/runtime desired state; a Dockerfile is not the Kubernetes scheduling specification.

**Orchestration:** schedules workloads, maintains replicas, handles discovery/networking, scaling, health checks, rolling updates and storage/configuration across a cluster. Examples: Kubernetes, ECS, Swarm. Managed Kubernetes examples: EKS, GKE, AKS, OpenShift/ROSA. Management of the control plane does not remove all customer responsibility.

| Kubernetes component | Role |
| --- | --- |
| API server | Authenticates/authorises/validates requests; interface to cluster state. |
| etcd | Distributed key-value store holding cluster configuration/state. |
| Scheduler | Chooses a suitable node for an unscheduled Pod, considering resources and constraints. |
| Controller manager | Runs reconciliation loops to bring actual state towards desired state. |
| Kubelet | Node agent; ensures assigned Pods' containers run and reports status. |
| Container runtime | Pulls images and runs containers, e.g. containerd. |
| kube-proxy | Common implementation of Service networking rules on nodes. |

**Pod creation sequence:** submit YAML via kubectl; API server validates and records the Pod in etcd; scheduler selects/binds a node through the API; kubelet observes the assignment and asks the runtime to start containers; status is reported back. An API response saying "created" does not mean the container is already ready.

**Pod:** smallest schedulable unit; one or more colocated containers sharing a network identity and potentially volumes. **ReplicaSet:** maintains the desired count of matching Pods. **Deployment:** manages ReplicaSets, updates and rollback. Replicas are copies of Pods, not a number of containers inside one Pod. **HPA:** adjusts desired replica count from metrics; a ReplicaSet alone maintains a fixed desired count.

**Service:** stable DNS/IP access to matching Pods using labels/selectors, even as Pod IPs change. **ClusterIP** = internal access; **NodePort** = a port on reachable node addresses; **LoadBalancer** = integrates with an external load balancer. **Ingress** is a separate HTTP/HTTPS routing resource, not a Service type; an Ingress controller implements host/path routing and possibly TLS termination across services.

**Other controllers:** StatefulSet = stable identities/storage for stateful workloads; Job = run to completion; CronJob = scheduled Jobs. **Readiness** controls eligibility for service traffic; **liveness** can restart an unhealthy container. RestartPolicy affects containers inside a Pod; a controller such as a Deployment replaces lost Pods after node failure. A bare Pod is not automatically made resilient merely by setting restartPolicy: Always.

Sources: Introduction to Docker Kubernetes, pp.1-28; all four IBM videos. Official Kubernetes documentation clarifies the scheduler, Service, Ingress and restart distinctions.

<!-- PAGEBREAK -->
## 10. Serverless applications and permissions
**Serverless:** the provider manages server provisioning and capacity. Servers still exist. You manage code, data, access, configuration, integration and monitoring. Typical benefits: less administration, automatic scaling and usage-based charging; trade-offs include cold starts, execution limits, distributed debugging and provider-specific integrations.

**Lambda:** function code runs in response to an event. Supply code/dependencies, handler, memory/timeout configuration and an execution role. Requests and execution duration/memory affect charges; other configured services can also cost money. A **handler** is the entry function; **event** holds input data; **context** provides runtime/request information.

| Invocation style | Behaviour | Example |
| --- | --- | --- |
| Synchronous | Caller waits for the result | API Gateway or a function URL invokes Lambda. |
| Asynchronous | Event is accepted for later execution | S3 event or SNS notification. |
| Event source mapping | Lambda polls a queue/stream and invokes code with records | SQS, DynamoDB Streams, Kinesis. |

Failures/retries vary by invocation type. Design idempotent handlers and configure failure handling; avoid assuming every event runs exactly once. Store durable state externally rather than relying on one execution environment.

**Two permissions questions:**
- **Who can invoke Lambda?** Invocation permissions, including a function resource policy for supported service triggers.
- **What can Lambda do?** Its IAM execution role grants access to resources, such as reading S3, writing DynamoDB or emitting CloudWatch Logs. The role trust policy allows Lambda to assume it. Poll-based sources also require suitable read permissions.

| Related service | Purpose |
| --- | --- |
| API Gateway | Managed API front door; routing, access controls, throttling and monitoring. |
| Cognito | Application user authentication/identity. |
| EventBridge | Event routing and scheduled-event integrations. |
| Step Functions | Coordinates multi-step workflows and state transitions. |
| Fargate | Runs containers without managing the underlying EC2 hosts. |
| AWS SAM | CloudFormation extension with concise serverless resource definitions; CLI builds, tests and deploys. |

**API concepts:** REST-style request/response uses HTTP methods such as GET, POST, PUT, DELETE. WebSockets provide persistent bidirectional communication. API Gateway **HTTP APIs** offer a simpler lower-cost feature set; **REST APIs** offer additional controls such as usage plans/API keys and request validation. API keys alone are not user authentication.

**Three-tier serverless example:** CloudFront + S3 serve the frontend; API Gateway invokes Lambda for business logic; DynamoDB stores data; Cognito handles users. An upload can trigger Lambda to process data, with SNS notifications and SQS queues for downstream work.

**Lab connection:** ECS orchestrates container tasks. With self-managed EC2 capacity you manage the hosts; Fargate handles host provisioning. Container/task scaling and scaling the host capacity are separate concerns when using EC2.

Sources: Serverless Computing, pp.2-45. The ECS comparison connects the concepts to your container lab.

<!-- PAGEBREAK -->
## 11. CDNs, HTTP caching and Lambda@Edge
**CDN:** distributed servers deliver content closer to users. This reduces latency, origin load and repeated long-distance transfers, and can improve availability. Replica selection may consider latency, load, geography and health. Direction mechanisms include DNS, HTTP redirects and anycast.

**Forward proxy:** represents clients accessing origin servers. **Reverse proxy:** represents servers to clients; can load-balance, cache, compress and terminate TLS. **Anycast:** the same IP is advertised from multiple locations; routing delivers traffic to a selected network-nearest location, not necessarily the geographically closest one.

**CloudFront flow:** configure an origin (e.g. S3 or HTTP server) and a distribution; clients use the distribution's domain. A viewer reaches a suitable edge location. On a cache hit, CloudFront serves the cached object. On a miss, it fetches from the origin, returns the response and caches it if eligible. Creating the distribution distributes configuration; it does not preload every object into every cache.

| HTTP item | Meaning |
| --- | --- |
| Cache-Control: max-age=N | Freshness lifetime in seconds. |
| private | A private/browser cache may store it; shared caches must not. |
| no-cache | Storage is allowed, but revalidate before reuse. |
| no-store | Do not store the response. |
| ETag + If-None-Match | Validate whether the cached version still matches. |
| Last-Modified + If-Modified-Since | Validate based on modification time. |
| 304 Not Modified | Cached copy can be reused; no replacement response body. |
| 200 OK | Normal response, typically including the representation. |

**TTL trade-off:** longer caching reduces origin work but risks stale data; short TTLs/validation improve freshness with more origin requests. Personalised responses need appropriate cache keys and cache controls. HTTPS is compatible with browser/CDN caching when the cache endpoint terminates TLS; an ordinary intermediary cannot inspect an opaque encrypted connection.

**Lambda@Edge event points:** viewer request; origin request; origin response; viewer response. Viewer events are near the viewer-facing boundary; origin events occur when contacting the origin. Functions can rewrite URLs, adjust headers, select content or implement redirects/checks close to users. Remember: **CloudFront caches/delivers; Lambda@Edge executes code to customise that delivery**.

**Calculation:** average delay = hit rate x hit delay + miss rate x miss delay. For 60% hits at 10 ms and 40% misses at 2 s: **0.6 x 0.010 + 0.4 x 2 = 0.806 s**. The CDN slide reverses these weights. Origin request rate becomes 20 x 0.4 = 8 requests/s. At 100 kbit/object over a 1.5 Mbit/s link, post-cache utilisation is 0.8/1.5 = **53.3%**; without caching demand is 2/1.5 = **133%**, so the link is overloaded.

Sources: CDN, pp.2-28; AWS Storage, pp.36-52. HTTP directive meanings checked against MDN; Lambda@Edge checked against AWS documentation.

<!-- PAGEBREAK -->
## 12. Monitoring, observability and DevOps
**Metrics:** numerical measurements over time. **Monitoring:** collect/aggregate/analyse signals to detect conditions. **Alerting:** notify or act when conditions warrant attention. **Observability:** infer internal system behaviour from its outputs and investigate why it behaves that way.

| Signal | What it tells you | Example |
| --- | --- | --- |
| Metrics | Trends, rates, thresholds | CPU usage, requests/s, latency percentiles. |
| Logs | Timestamped events and detail | An exception or failed authentication. |
| Traces | One request's path through services | Spans showing API, service and DB time. |

**Four golden signals:** **latency** (how long requests take); **traffic** (demand/request rate); **errors** (failed or incorrect requests); **saturation** (how full constrained resources are). Collect host CPU/memory/disk, application success/error rates, and network loss/latency/bandwidth. A healthy VM does not prove a healthy application.

**Distributed monitoring challenges:** ephemeral containers and changing locations; multiple services/languages; network calls replacing local calls; serialization overhead; hidden virtual-to-physical relationships; identifying infrastructure versus application failures. Correlate requests across services and discover changing containers automatically. Very chatty services may need redesigned boundaries, caching or colocation.

| Tool/framework | Role |
| --- | --- |
| CloudWatch | AWS metrics, logs, alarms and dashboards. |
| Prometheus | Scrapes and stores time-series metrics; evaluates queries/rules and alerts. |
| Grafana | Dashboards and visualisation from data sources such as Prometheus. |
| OpenTelemetry | Vendor-neutral instrumentation, collection and export of metrics/logs/traces. |
| OTel Collector/exporters | Receive/process telemetry and send it to backends. |
| ELK | Elasticsearch searches/indexes; Logstash collects/transforms; Kibana visualises. |

**DevOps:** development and operations share responsibility, communicate and automate delivery. The O'Reilly article links its emergence to large distributed services, frequent changes and cloud infrastructure. Culture and tooling both matter: collaboration without automation is insufficient, and buying tools alone does not create collaboration.

**CI:** integrate changes frequently with automated build/tests. **Continuous delivery:** changes remain deployable, with a possible release approval. **Continuous deployment:** passing changes automatically reach production. Small releases make changes easier to understand, diagnose and roll back. Version control, infrastructure as code, automated tests and monitoring support this.

**Blameless postmortems** examine contributing conditions and improve systems. **Chaos engineering** tests resilience through controlled failures. **DevSecOps** incorporates security into development/operations. **SRE** applies engineering to reliability. **NoOps/serverless does not eliminate operations:** security, incidents, cost and overall service behaviour still need ownership.

Sources: Monitoring, pp.2-24; O'Reilly, The evolution of DevOps; IBM orchestration video. The DevOps article is synthesised here rather than reproduced.

<!-- PAGEBREAK -->
## 13. Last-minute recall and common traps
Try covering the right column and answering aloud.

| Prompt | Answer to recall |
| --- | --- |
| Five cloud characteristics? | Self-service; broad network access; pooling; elasticity; measured service. |
| Type 1 versus Type 2? | Hardware-level hypervisor versus hypervisor on a host OS. |
| BT versus PV versus hardware assist? | Rewrite instructions; guest hypercalls; CPU guest-mode/exit support. |
| VT-x versus EPT versus VT-d? | CPU; memory translation; device/I/O isolation. |
| Scale out versus scale up? | More instances versus a larger instance. |
| RTO versus RPO? | Recovery-time target versus data-loss window target. |
| ELB versus Auto Scaling? | Distribute requests versus change/maintain instance capacity. |
| Multi-AZ standby versus read replica? | Synchronous HA/failover versus asynchronous read scaling. |
| SQS receive versus delete? | Temporarily hide for processing versus remove after success. |
| Visibility timeout versus DLQ? | Retry after invisibility expires versus isolate repeated failures. |
| SNS fan-out with durable backlogs? | One SNS topic with a separate SQS queue per consumer group. |
| S3 versus EBS versus EFS? | Objects versus attached blocks versus shared files. |
| Pod versus Deployment versus Service? | Execution unit versus managed replicas/updates versus stable access. |
| Scheduler versus kubelet? | Choose a node versus run assigned workloads on that node. |
| Ingress versus Service? | HTTP routing rules/controller versus network access to selected Pods. |
| Lambda invocation versus execution permission? | Who may call it versus what it may access. |
| CloudFormation versus SAM? | General infrastructure templates versus serverless-focused extension/tooling. |
| CloudFront versus Lambda@Edge? | Cache/deliver content versus customise requests/responses with code. |
| Monitoring golden signals? | Latency, traffic, errors, saturation. |
| Metrics versus logs versus traces? | Measurements; events; request journeys. |

**Avoid these claims:** cloud always costs less; containers have independent kernels; an ALB creates EC2 instances; every replica is a backup; a DLQ repairs errors; CORS grants authorisation; receiving an SQS message deletes it; every Pod loss is fixed by restartPolicy; no-cache means no storage; every Glacier class has hours-long retrieval.

**Slide caveats:** older slides contain service quotas, prices, defaults and broad product claims that have changed. Learn the mechanisms and comparisons first. In particular, FIFO deduplication does not guarantee exactly-once business side effects; new S3 uploads are encrypted by default; a single-standby RDS deployment is not read scaling; Kubernetes replicas mean Pod copies. The CDN worked arithmetic is corrected in section 11.

**Final active-recall drill:** explain the three sample short answers without looking; sketch a two-AZ web application; talk through an SQS failure/retry; talk through Pod creation; choose a storage/database service for a short scenario. Revisit whichever explanation you cannot complete clearly.

<!-- PAGEBREAK -->
## Sources and coverage
Primary source: lectures.zip from https://github.com/harryoshea20107680/CloudComputing1Revision (downloaded from main; archive size 22,405,453 bytes). All 15 PDFs were reviewed; image-only diagrams/tables relevant to the notes were also inspected.

| Lecture file | Covered principally in |
| --- | --- |
| Sample Questions.pdf; Module Outline.pdf | Assessment information and section 1 |
| Cloud Computing Concepts.pdf | Section 2 |
| Virtualisation.pdf; Virtualisation Summary.pdf | Section 3 |
| AWS HA Fault Tolerance.pdf | Sections 4, 6, 8 |
| AWS HA Fault Tolerance SNS SQS Notes.pdf | Sections 4, 6 |
| AWS Well-Architected Framework.pdf | Section 5 |
| AWS Storage.pdf; Storage.pdf | Section 7 |
| AWS Databses.pdf | Section 8 |
| Introduction to Docker  Kubernetes.pdf | Section 9 |
| Serverless Computing.pdf | Sections 5, 6, 10 |
| CDN.pdf | Section 11 |
| Monitoring.pdf | Section 12 |

**Lecturer-linked resources reviewed:**
- Mike Loukides, The evolution of DevOps: https://www.oreilly.com/radar/the-evolution-of-devops/
- IBM, Container Orchestration Explained: https://www.youtube.com/watch?v=kBF6Bvth0zw
- IBM, Kubernetes Explained: https://www.youtube.com/watch?v=aSrqRSk43lY
- IBM, How does Kubernetes create a Pod?: https://www.youtube.com/watch?v=BgrQ16r84pM
- IBM, Kubernetes Ingress in 5 mins: https://www.youtube.com/watch?v=NPFbYpb0I7w

**Primary documentation used to resolve important ambiguities:**
- SQS visibility and retries: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html
- SQS outage/deduplication behaviour: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/designing-for-outage-recovery-scenarios.html
- RDS single-standby Multi-AZ: https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZSingleStandby.html
- S3 default encryption: https://docs.aws.amazon.com/AmazonS3/latest/userguide/default-bucket-encryption.html
- CloudFormation: https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html
- Lambda@Edge: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/lambda-at-the-edge.html
- Kubernetes components: https://kubernetes.io/docs/concepts/overview/components/
- Pod lifecycle: https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/
- Services: https://kubernetes.io/docs/concepts/services-networking/service/
- Ingress: https://kubernetes.io/docs/concepts/services-networking/ingress/
- HTTP Cache-Control: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control

These are revision notes, not an official marking scheme or a prediction of the assessment questions. Use the lecturer's question wording when selecting the most appropriate answer.
