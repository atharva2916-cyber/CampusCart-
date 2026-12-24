# CampusCart pilot and product validation

## Pilot hypothesis

Students often need semester-specific items for a short period. A trusted local exchange could reduce acquisition cost and unused inventory. The prototype demonstrates the flow but has no evidence of actual demand or retention yet.

## Scope and success criteria (proposed, not achieved)

| Measure | Proposed pilot target | Measurement |
| --- | --- | --- |
| Activation | 50 consenting demo participants | Registered, manually approved accounts |
| Time to first successful listing | Median below 3 minutes | Opt-in task usability test |
| Search relevance | At least 70% of test queries rated useful | Consented feedback with an approved test catalogue |
| Listing conversion | Measure, then set threshold | Completed exchanges / eligible listings |
| Support | Track rejected or disputed handoffs and resolution time | Human-administered review |
| ML price quality | Compare against median baseline on real consented closed transactions | MAE by category, rental/sale, institution and time |
| Ranking | Compare NDCG@5 and click metrics against V2 baseline | Offline time/user split, then consented A/B test |
| Anomaly triage | Set false-positive and false-negative targets with reviewers | Human-labeled listing observations, manual appeal |

## Illustrative revenue hypothesis

The V2 prototype simulates a ₹25 registration fee and 7.5% commission after receipt. A ₹500 completed exchange would imply ₹37.50 in gross platform commission before provider fees, taxes, support, refunds and operational costs. No fees are charged today. This is a business-model hypothesis, not a forecast or a recommendation about payment compliance.

## Validation plan

1. Test usability with fictional records and sample product photos first.
2. Interview student buyers, sellers and an institution representative; ask about pain points without asking for ID details.
3. Document written permission, privacy design, complaint/dispute processes and security review before onboarding real users.
4. Use only institution-approved verification and a legally appropriate marketplace payment-provider setup. No improvised escrow.
5. Gather opt-in, minimized, purpose-limited transaction and interaction data. Compare MLE models on time-disjoint and institution-disjoint evaluation, report subgroup sample sizes, error and drift.
6. Launch small with human review. Evaluate outcomes before scaling. The demo cannot substitute for a production security assessment or payment-provider approval.

## Hiring-manager discussion

Explain why the synthetic benchmark is a reproducibility exercise, which labels were generated, why group splitting matters, how the exported trees are evaluated, and what concrete data would be needed to validate actual utility. Demonstrate both failure cases and successes. Do not present expected pilot goals as achieved traction.
