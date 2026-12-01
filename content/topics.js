export const topics = [
  ['foundations', 'Cloud foundations', 'Service models, shared responsibility and cloud characteristics.', 2],
  ['virtualisation', 'Virtualisation', 'Hypervisors, CPU modes, memory translation and I/O.', 3],
  ['availability', 'Availability & scaling', 'Load balancing, Auto Scaling, AZs and traffic routing.', 4],
  ['architecture', 'Architecture & recovery', 'RTO/RPO, disaster recovery, CloudFormation and the six pillars.', 5],
  ['messaging', 'Messaging & microservices', 'SQS, SNS, RabbitMQ, retries and loose coupling.', 6],
  ['storage', 'Cloud storage', 'S3, EBS, EFS, lifecycle rules and access patterns.', 7],
  ['databases', 'Cloud databases', 'RDS, Aurora, DynamoDB, replication and scaling.', 8],
  ['containers', 'Containers & Kubernetes', 'Pods, controllers, scheduling, Services and Ingress.', 9],
  ['serverless', 'Serverless', 'Lambda, invocation styles, permissions and managed services.', 10],
  ['cdn', 'CDNs & caching', 'CloudFront, HTTP caching, Lambda@Edge and calculations.', 11],
  ['monitoring', 'Monitoring', 'Metrics, logs, traces, golden signals and telemetry tools.', 12],
  ['devops', 'DevOps', 'Delivery practices, automation, feedback and shared ownership.', 12],
].map(([id,title,description,section],index)=>({id,title,description,section,index:index+1}));

export const resources = [
  ['Lecture archive', 'https://github.com/harryoshea20107680/CloudComputing1Revision/blob/main/lectures.zip'],
  ['The evolution of DevOps · O’Reilly', 'https://www.oreilly.com/radar/the-evolution-of-devops/'],
  ['Container Orchestration Explained · IBM', 'https://www.youtube.com/watch?v=kBF6Bvth0zw'],
  ['Kubernetes Explained · IBM', 'https://www.youtube.com/watch?v=aSrqRSk43lY'],
  ['How does Kubernetes create a Pod? · IBM', 'https://www.youtube.com/watch?v=BgrQ16r84pM'],
  ['Kubernetes Ingress in 5 mins · IBM', 'https://www.youtube.com/watch?v=NPFbYpb0I7w'],
].map(([title,url])=>({title,url}));
