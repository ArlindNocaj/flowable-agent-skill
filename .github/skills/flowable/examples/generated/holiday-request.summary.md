# BPMN Summary

Target namespace: `http://www.flowable.org/processdef`

## Holiday Request

- ID: `holidayRequest`
- Executable: `true`
- Nodes: 8
- Sequence flows: 7

| ID | Name | Type | Flowable details |
| --- | --- | --- | --- |
| startEvent | Request submitted | startEvent |  |
| submitRequest | Submit holiday request | userTask | form=holidayRequestForm; assignee=${employee} |
| reviewRequest | Manager review | userTask | form=holidayApprovalForm; groups=managers |
| approvalDecision | Approved? | exclusiveGateway |  |
| notifyPayroll | Notify payroll | serviceTask | type=external-worker; topic=payroll-notification |
| notifyEmployeeRejected | Notify employee | serviceTask | delegate=${holidayNotificationDelegate} |
| approvedEnd | Holiday approved | endEvent |  |
| rejectedEnd | Holiday rejected | endEvent |  |

| ID | Source | Target | Name | Condition |
| --- | --- | --- | --- | --- |
| flow_start_to_submit | startEvent | submitRequest |  |  |
| flow_submit_to_review | submitRequest | reviewRequest |  |  |
| flow_review_to_decision | reviewRequest | approvalDecision |  |  |
| flow_approved | approvalDecision | notifyPayroll | Approved | ${approved == true} |
| flow_rejected | approvalDecision | notifyEmployeeRejected | Rejected |  |
| flow_payroll_to_end | notifyPayroll | approvedEnd |  |  |
| flow_rejected_to_end | notifyEmployeeRejected | rejectedEnd |  |  |

