# APIs

## Java Services

- `RepositoryService`: deployments, process definitions, resources, diagrams.
- `RuntimeService`: process instances, variables, signals, triggers.
- `TaskService`: query, claim, assign, delegate, resolve, complete tasks.
- `HistoryService`: historic process, task, activity, and variable data.
- `ManagementService`: jobs, timers, external worker jobs, engine metadata.
- `IdentityService`: users/groups, often backed by external identity.
- `FormService`: optional form metadata and submissions.
- `DynamicBpmnService`: limited runtime behavior overrides without redeploying.

## Open Source Process REST

Common endpoints:

- `POST /repository/deployments`: multipart deployment upload.
- `GET /repository/deployments`
- `GET /repository/deployments/{id}/resources`
- `GET /repository/process-definitions`
- `GET /repository/process-definitions/{id}/model`
- `GET /repository/process-definitions/{id}/resourcedata`
- `POST /runtime/process-instances`
- `GET /runtime/process-instances`
- `POST /query/process-instances`
- `GET /runtime/tasks`
- `POST /query/tasks`
- `POST /runtime/tasks/{taskId}` with actions such as `claim`, `complete`,
  `delegate`, and `resolve`
- `GET /form/form-data`
- `POST /form/form-data`
- `GET /history/...`

## Enterprise REST Base Paths

- App API: `/app-api`
- BPMN API: `/process-api`
- CMMN API: `/cmmn-api`
- DMN API: `/dmn-api`
- Form API: `/form-api`
- External Worker API: `/external-job-api`
- Design API: `/design-api`
- Service Registry API: `/service-registry-api`

App deployment:

- `POST /app-api/app-repository/deployments`
- Multipart upload with a filename ending in `.app`, `.zip`, or `.bar`
- Requires administrator rights

External workers:

- `POST /external-job-api/acquire/jobs`
- `POST /external-job-api/acquire/jobs/{jobId}/complete`
- `POST /external-job-api/acquire/jobs/{jobId}/fail`
- `POST /external-job-api/acquire/jobs/{jobId}/bpmnError`
- `GET /external-job-api/jobs`
- `POST /external-job-api/unacquire/jobs`

## Public Resources

- [Flowable open source docs](https://www.flowable.com/open-source/docs/)
- [Flowable engine GitHub repository](https://github.com/flowable/flowable-engine)
- [Open source Javadocs](https://www.flowable.com/open-source/docs/all-javadocs/index.html)
- [Flowable BPMN API docs](https://www.flowable.com/open-source/docs/bpmn/ch04-API/)
- [Flowable BPMN deployment docs](https://www.flowable.com/open-source/docs/bpmn/ch06-Deployment/)
- [Flowable BPMN constructs](https://www.flowable.com/open-source/docs/bpmn/ch07b-BPMN-Constructs/)
- [Flowable BPMN REST docs](https://www.flowable.com/open-source/docs/bpmn/ch14-REST/)
- [Flowable Enterprise docs](https://documentation.flowable.com/latest/)
- [Enterprise REST overview](https://documentation.flowable.com/latest/develop/core-swagger)
- [App deployment docs](https://documentation.flowable.com/latest/develop/be/app-deployment/)
- [Auto deployment docs](https://documentation.flowable.com/latest/develop/be/auto-deployment/)
- [Flowable model validation](https://documentation.flowable.com/latest/reactmodel/model-validation/)
- [Flowable service registry](https://documentation.flowable.com/latest/reactmodel/service-registry/introduction/introduction-service-registry/)
- [Process API OpenAPI YAML](https://developer-docs.flowable.com/swagger-docs/2025.2/process/flowable-swagger-process.yaml)
- [App API OpenAPI YAML](https://developer-docs.flowable.com/swagger-docs/2025.2/app/flowable-platform-swagger-app.yaml)
- [External Worker API OpenAPI YAML](https://developer-docs.flowable.com/swagger-docs/2025.2/external-worker/flowable-swagger-external-worker.yaml)

