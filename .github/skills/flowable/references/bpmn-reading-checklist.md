# BPMN Reading Checklist

Use this checklist before changing a Flowable BPMN process.

## Namespace Pattern

Flowable BPMN often uses:

```xml
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
  xmlns:omgdc="http://www.omg.org/spec/DD/20100524/DC"
  xmlns:omgdi="http://www.omg.org/spec/DD/20100524/DI"
  xmlns:flowable="http://flowable.org/bpmn"
  targetNamespace="http://www.flowable.org/processdef">
```

Preserve namespaces and `flowable:*` extension attributes.

## Process Graph

Inspect:

- `startEvent`, `endEvent`, boundary events, intermediate events
- `userTask`
- `serviceTask`, `scriptTask`, `businessRuleTask`, `sendTask`, `receiveTask`
- gateways: `exclusiveGateway`, `parallelGateway`, `inclusiveGateway`,
  `eventBasedGateway`
- `sequenceFlow` source/target and `conditionExpression`
- `subProcess`, event subprocesses, and `callActivity`
- timers, messages, signals, errors, escalation, and compensation handlers

## Flowable Attributes To Notice

User tasks:

- `flowable:formKey`
- `flowable:assignee`
- `flowable:candidateUsers`
- `flowable:candidateGroups`
- `flowable:dueDate`
- `flowable:priority`

Service tasks:

- `flowable:class`
- `flowable:delegateExpression`
- `flowable:expression`
- `flowable:type="http"`
- `flowable:type="external-worker"`
- `flowable:topic`

Other references:

- call activity `calledElement`
- default sequence flow IDs on gateways
- DMN decision/table references
- message/signal/error references
- form keys and page/form assets

## Gateway And Timer Risks

- Exclusive gateway outgoing order matters. Flowable selects the first true
  conditional outgoing flow in XML order. If none match and no default flow
  exists, execution fails.
- Timer definitions use ISO-8601 date/duration/cycle values or cron expressions.
  Timers and async continuations require the async executor.
- Boundary events can interrupt or run non-interrupting behavior depending on
  `cancelActivity`.

## Multi-Instance And Variables

Inspect `multiInstanceLoopCharacteristics`, especially:

- `flowable:collection`
- `flowable:elementVariable`
- `completionCondition`
- sequential vs parallel multi-instance behavior

Track start variables, process variables, task-local variables, transient
variables, form outputs, decision inputs/outputs, and variables used by
expressions or listeners.

