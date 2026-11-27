# Experimental Protocol: Evaluating Design-System Compliance in AI-Generated Frontend Code

**Thesis Project:** Automated Evaluation and Correction of Design-System Compliance in AI-Generated Frontend Code

**Protocol Version:** 1.0  
**Status:** Draft for Review  
**Design System:** IBM Carbon React  
**Carbon Version:** 1.119.0  
**Components Included:** Button, TextInput, and Checkbox

## Introduction and Problem Description
AI code generators could produce the frontend code quite quickly, however, the generated code will not be in line with the project design system guidelines. The current examples use the native **HTML** button while the design system expects to use the Carbon Button with unsupported attributes or with wrong interaction.

Nevertheless, not all structural mismatches between implementation and its specification mean that there is something wrong with the user interaction. In other words, the implementation may be working properly in spite of the structural mismatch in the code. What makes the problem difficult is that although the structural checker can detect the mismatch, it will not know whether the desired behavior has been maintained.

At the same time, a correct behavior does not guarantee the implementation to be design system compliant. If the project requires the usage of some particular component, the usage of another one is not an appropriate solution regardless of its reaction to some user interaction (for example, clicking).

For the present work, the goal is to see whether the addition of behaviour checks to structural compliance testing results in more accurate classification of violations. The experiment will distinguish between structural compliance and behaviour, such that an implementation which is behaviourally correct is not automatically assumed to be compliant.

The key objective is to contrast a standard method of evaluating compliance structurally with one that also evaluates for the behaviour. A subsidiary experiment will test whether violations can be corrected without altering expected behaviour.

## Research Questions
The primary research question to address is: To what degree does functional-equivalence-aware evaluation lower false positive detections of design system violations in AI-generated frontend code when compared to traditional structural compliance evaluation?

Three subsidiary questions will also be answered during the research process:
- **RQ1**: Which kinds of structural deviations in the design system in AI-generated implementations preserve the required UI behavior?
- **RQ2**: To what degree does the inclusion of functional equivalence increase precision in detecting design system violations?
- **RQ3**: Are detected design system violations automatically fixable while preserving the required UI behavior?

In order to answer **RQ1**, I will classify structural deviations found in the generated implementations and document if the required behavior is maintained. For **RQ2**, I will compare the outcomes of the two methods using defined metrics. And for **RQ3**, I will perform a separate repair experiment on the implementations that violate the design system.

## Research Methodology

I will perform an experimental comparative study. Both methods will analyze the same tasks and implemented solutions. They will also use the same version of Carbon, rule set, structure rules, expected behavior and references.

The only difference between the methods will be the inclusion of behavioral tests results into classification.

### 3.1 Approach A: Structured Compliance Assessment

Approach A will compare the output code with rules set out in the design system rulebook. Depending on what needs to be checked, the assessment could include the use of a Carbon component, support for the attributes and variants, and existence of required states and other constraints.

Approach A does not take into account any behavioural testing data when determining the structural compliance category. The purpose of the approach is to set up the baseline.

### 3.2 Approach B: Functional-Equivalence-Aware Testing

The Approach B will perform all the structure analysis as in Approach A, followed by behavioural testing for all the selected implementations.

The procedure will consist of the following:

- Structural checker run.
- Recording the results of the structure.
- Behavioural testing according to the requirements of the task.
- Comparing the obtained results to the expected behaviour.
- Classification of the result according to the present protocol.

### 3.3 Ensuring a Fair Comparison

In order to ensure that the comparison is relevant and useful, both methods will involve:

- Using identical tasks and generated code.
- Using identical versions of Carbon and dependencies.
- Using identical rulebook and structural rules.
- Using identical behavioural requirements for each task.
- Using identical reference labels and dataset for evaluation.

Structural results obtained using Approach A will be preserved when Approach B is compared. In that way it will be possible to see how the system changes by introducing behavioural verification.

Behavioural testing will enable us to identify whether or not the necessary interaction is maintained. It will not necessarily rule out a compulsory violation of a design system. For instance, if a task demands a Carbon Button, a native HTML button that correctly handles click interaction may still be a violation of the component requirement.

These findings will be able to classify the following: violations, different implementations maintaining the interaction requirement, complete compliance, and incomplete evidence.


## Scope of the Experiment

### 4.1 Design-System Version

The experiment will be done using **IBM** Carbon React version 1.**119**.0. The design-system version must stay the same throughout the experiment. Prior to the experiment, I will document the installed version of the package, component **API** declarations, dependencies lockfile, and rulebook version.

### 4.2 Components

The first test will include three components of Carbon: Button, TextInput, and Checkbox.

| Component | Structural tests can include | Behavioral tests can include |
| --- | --- | --- |
| Button | Necessary Carbon component, correct kind and size, necessary properties | Functioning of an enabled button, behavior of a disabled one and the task-related functionality |
| TextInput | Necessary component, correct type and size, necessary properties and states | Enter text, change value, behave like a disabled or readonly element, and validation if necessary |
| Checkbox | Necessary component, correct properties and states | Change state, initial state, behave like a disabled element and state changes |

These are types of checks, but it is not meant to replace the rulebook itself. The specific requirements will be gotten from the final rulebook and compared with Carbon 1.**119**.0. Only those requirements that apply to the task at hand will be assessed.

### 4.3 What is Not Included

In the first round of testing, the following factors will not be included: any component that lies outside of the three chosen components; comparison between Carbon versions; full visual similarity rating; and the entire accessibility test.

These limitations will be mentioned during the analysis of the results. I will not introduce any new criteria for evaluation based on the results of the test unless it is clearly justified and documented.

## Scope of the Experiment

### 4.1 Design-System Version

The experiment will be done using **IBM** Carbon React version 1.**119**.0. The design-system version must stay the same throughout the experiment. Prior to the experiment, I will document the installed version of the package, component **API** declarations, dependencies lockfile, and rulebook version.

### 4.2 Components

The first test will include three components of Carbon: Button, TextInput, and Checkbox.

| Component | Structural tests can include | Behavioral tests can include |
| --- | --- | --- |
| Button | Necessary Carbon component, correct kind and size, necessary properties | Functioning of an enabled button, behavior of a disabled one and the task-related functionality |
| TextInput | Necessary component, correct type and size, necessary properties and states | Enter text, change value, behave like a disabled or readonly element, and validation if necessary |
| Checkbox | Necessary component, correct properties and states | Change state, initial state, behave like a disabled element and state changes |

These are types of checks, but it is not meant to replace the rulebook itself. The specific requirements will be gotten from the final rulebook and compared with Carbon 1.**119**.0. Only those requirements that apply to the task at hand will be assessed.

### 4.3 What is Not Included

In the first round of testing, the following factors will not be included: any component that lies outside of the three chosen components; comparison between Carbon versions; full visual similarity rating; and the entire accessibility test.

These limitations will be mentioned during the analysis of the results. I will not introduce any new criteria for evaluation based on the results of the test unless it is clearly justified and documented.

### 5.1 Task Creation

Tasks will be created that can be performed individually. They will provide information about the action to be performed by the component, design system requirements, and the behavior that needs to be achieved.

Some of the tasks may be:

- A main button performing an action.
- A disabled button not performing an action.
- A text input updating its value on entering some text.
- A read-only input not allowing user interaction.
- A checkbox changing its checked property on activation.
- A disabled checkbox not allowing any change in its property.

These are examples of the possible tasks. This does not imply that the dataset has been developed yet. The actual task set and the number of implementations will be documented before the evaluation.

### 5.2 Gathering Implementations

I will gather AI-generated implementations for each task, and save those implementations alongside the associated task specification. In cases where feasible, the dataset will contain examples of both compliant implementations, and of examples with deviations in the specified form of control. It is hoped that this will allow testing of whether the evaluation methods are capable of discriminating between structural and behavioral outcomes.

Categories for potential deviations may include:

- Using a native **HTML** element rather than a required Carbon component.
- Utilization of an unsupported property or variant.
- Missing required property or incorrectly using one.
- Incorrect handling of disabled or read-only states.
- Incorrect interaction or state updates.
- Structurally different but functionally equivalent implementation.

Each implementation will receive a unique identifier, with its source code, task assignment, generation process, and evaluation results associated with that identifier.

Any pilot study conducted to improve the design of the tasks or tests will have its results kept separately from the final evaluation dataset. Size of the dataset must be determined prior to the experiment.

### 5.3 Information to Record

In order to ensure reproducibility, the following information will be recorded, wherever possible:

- Identifier for task and implementation.
- AI model and version.
- Prompt and generation settings used.
- Source code before modification and dependency lockfile.
- Carbon and rulebook versions.
- Output from the structural checker.
- Output from behavioural test.
- Labeling ground truth and evidence for labeling.
- Modifications to the implementation after generation.

The original generated code will be saved such that changes in the future will not overwrite the evidence used in the experiment.

## Classification Guidelines

There is a need to classify the information obtained from the structural analysis, behavioral analysis, and implementation.

### 6.1 Structural Conclusion

Every rule that applies to the program will get one of the following four conclusions:

- Pass: The rule is satisfied.
- Violation: The rule is not satisfied.
- Not applicable: This rule does not apply to this task.
- Cannot be determined: Insufficient data available to verify the rule.

The structural conclusions must be made prior to the behavioral conclusions.

### 6.2 Behavioral Outcome

Behavioral testing will consider the following three potential behavioral outcomes:

- Behavioral preservation: All behavioral assertions associated with the task are successful.
- Behavioral non-preservation: At least one of the behavioral assertions fails.
- Unspecified: There is not enough evidence from the tests or the environment to determine.

Any issue related to the environment or errors in test execution shall not be considered failure of the implementation itself.

### 6.3 Final Classification

Every implementation will be given a final classification according to the structural and behavioural information.

| Classification | Meaning |
| --- | --- |
| Violation confirmed | An absolute design-system rule is broken or behaviour is not as required, there is enough evidence |
| Behaviourally equivalent structural deviation | A structural deviation is present, but all required behaviour has been maintained for the task |
| Conforming implementation | All mandatory structural and behavioural requirements have been passed |
| Uncertain / inconclusive | There is not enough evidence to make an informed decision |

Compliance does not guarantee behaviourally equivalent structural deviant. For instance, a use of native button instead of mandatory Carbon Button can keep click behaviour but violate the rulebook nonetheless. This differentiation is significant since this thesis concerns the compliance issue of the design system rather than the behaviour.

Prior to the main experiment, the rulebook should specify the requirements that are mandatory and if there is an alternative implementation of those requirements. The criteria for classification won’t be altered based on the experiment outcomes regardless of their performance.

### 6.4 Definition of a False Positive

A false positive is a situation where the algorithm indicates that there is a violation, but the reference annotation states that the requirement is satisfied.

At the rule level, a false positive happens when a rule is identified as being violated when, in reality, the ground truth indicates that the rule is not violated. At the implementation level, a false positive happens when an implementation is indicated to be a violation of the requirements, although the reference annotation indicates that it is fully conforming.

Units of analysis have to be identified consistently.

However, we should avoid the mistake of calling every behaviourally-correct structural deviation a false positive as well. A design system violation still occurs when the implementation fails to follow one of the mandatory requirements of the Carbon components regardless of the functioning of the interaction.

## Determining Ground Truth

The ground truth will serve as the reference labels to assess both methods. The ground truth needs to be determined independent of the final predictions done through both methods.

### 7.1 Evidence for the Reference Labels

An evaluation of each implementation would be based on the following:

- The frozen design system rulebook.
- The expected behavior of the task.
- API of the Carbon component.
- Findings from the behavioral tests specified.
- Source code examination if necessary.

The annotation will indicate the passing and failing structural rules, passing and failing behavioral assertions, and an indeterminate finding.

### 7.2 Annotation Process

The following process will be used:

1. First, define the requirements and rules that apply to the task before evaluation.
2. Evaluate the implementation with respect to structural rules.
3. Test the implementation using predefined behavioural tests.
4. Examine the code and test results in order to detect any ambivalent examples.
5. Apply the reference classification according to the criteria specified in Section 6.
6. Describe the reason for making the decision together with the evidence.

When it is possible, a second reviewer will independently examine a selected number of implementations or all ambivalent cases. In case of any disagreement, it will be documented and solved according to the predefined criteria. When it is not possible to have a second reviewer, this will be reported in the thesis and evidence for each decision will be kept.

Ground-truth labels will not be changed just because they contradict one of the evaluation methods.

## Behavioral Testing

Behavioral testing will test if the implementations satisfy the behavioral specifications established for the tasks.

### 8.1 Test Specifications

The tasks will be accompanied by behavioral specifications to be fulfilled in the course of testing. The testing process will concentrate on the results rather than the coding methodology, unless the specification explicitly demands this coding methodology.

These include:

- The click of an enabled button invokes the expected behavior.
- The click of a disabled button does not invoke the expected behavior.
- Typing invokes the expected input value.
- Read-only input prevents any modification by the user.
- Clicking a checkbox changes the checked status.
- A disabled checkbox cannot be modified by the user.

Only pertinent tests to the assigned task will be done.

### 8.2 Test Execution

The tests will be executed in an environment that is constant throughout, having similar dependencies and configurations. Similar behavioral tests will be conducted for both evaluation methods. Results, failures, errors during test execution, and any logs will be stored.

Failure due to test environment will be separated from the failure due to implementation itself.

### 8.3 Definition of Behavioural Equivalence

In this context, an implementation will be termed as being behaviourally equivalent when it satisfies all the necessary behavioural assertions set out for it to pass based on the test conditions stated.

It is a restrictive definition in that passing the tests does not guarantee that the two implementations behave exactly the same way in all possible cases, on all devices, or with all accessibility settings. Thus, the outcome will be termed behavioural equivalence based on the test conditions stated.

## Metrics for Evaluation

The first metric is to measure the ability of each technique to detect violations of the design system. Further analysis will characterize behaviourally equivalent violations and will consider the outcome of the repair experiment.

### 9.1 Confusion Matrix

In the main analysis for the binary classifier, each tested case is predicted to have a label and a ground-truth label.

| Prediction | Ground truth: Violation | Ground truth: No violation |
| --- | --- | --- |
| Prediction: Violation | True positive (TP) | False positive (FP) |
| Prediction: No violation | False negative (FN) | True negative (TN) |

The uncertain or indeterminate cases will be treated differently and not just automatically classified as either violation or no violation.

### 9.2 Primary Metrics

Precision measures the proportion of reported violations that are genuine violations.

\[
\mathrm{Precision}=\frac{TP}{TP+FP}
\]

False-positive rate (**FPR**) measures the proportion of genuine non-violations that are incorrectly reported as violations.

\[
\mathrm{FPR}=\frac{FP}{FP+TN}
\]

Recall measures the proportion of genuine violations that the approach detects.

\[
\mathrm{Recall}=\frac{TP}{TP+FN}
\]

F1-score combines precision and recall into one measure.

\[
F1=2\cdot\frac{\mathrm{Precision}\cdot\mathrm{Recall}}{\mathrm{Precision}+\mathrm{Recall}}
\]

If a metric cannot be calculated because its denominator is zero, it will be reported as undefined and the handling decision will be documented.

### 9.3 Comparing the Two Approaches

Comparison will be done using the same reference labels for both approaches. The first comparison point will be difference in precision:

\[
\Delta P=P_B-P_A
\]

where \(P_A\) is the precision of Approach A and \(P_B\) is the precision of Approach B.

In addition, I will compute the difference in false-positive rate:

\[
\Delta FPR=FPR_B-FPR_A
\]

A negative number implies that Approach B has a lower false-positive rate.

Recall will be taken into account in addition to the above metrics. One might be tempted to cut down on false positives by simply making less reports of violations without noticing the actual issues. Therefore, the results will include confusion-matrix counts, the number of units examined, precision, false-positive rate, recall, and F1-score for both approaches.

If feasible, uncertainty intervals and paired tests will be conducted as well. However, rule-level and implementation-level results will be kept separate.

### 9.4 Analysis of Behaviourally Equivalent Deviations

To answer **RQ1**, I will present:

- The number of structurally flagged implementations that maintain the correct behavior.
- The number of implementations that do not maintain the correct behavior.
- The number of unclear or inconclusive cases.
- The difference between these results for each type of widget: Button, TextInput, and Checkbox.
- The difference among the various types of structural deviations.

This will provide a better understanding of the reasons behind the difference in results.

### 9.5 Metrics for Automatic Repair

The repair experiment will be conducted independently of the primary detection comparison and will employ the following metrics:

- Repair success rate: This is the percentage of repairs that fix the targeted confirmed violation.
- Behavior preservation rate: This is the percentage of repaired implementations that satisfy all behavioral assertions.
- Violation residue rate: This is the percentage of repaired implementations that have at least one confirmed violation.
- Regression rate: This is the percentage of repaired implementations that either violate any rule or fail an originally passing behavioral assertion.

The original implementation will be retained and both structural and behavioral tests will be done before and after repairs. Repair results will not be used to modify the original detection labels.

## Experiment Procedure

The following steps will be taken to conduct the experiment:

1. **Rulebook finalisation.** Check the scope of components, structural rules, behavioural requirements, evidence of the API, and classification. Register the version of the rulebook to be applied.
2. **Task preparation.** Prepare the task description and formulate the necessary behavioural assertions.
3. **Dataset creation.** Develop or gather the implementations and preserve their source code and generation information.
4. **Ground truth creation.** Annotate structural conformity and behavioural result according to the above-mentioned procedure.
5. **Execution of Approach A.** Apply the structural checker and register the results.
6. **Execution of Approach B.** Apply the structural checker and add the behavioural verification step to it.
7. **Results comparison.** Measure the predefined metrics against the ground truth labels.
8. **Conduct repair experiment.** Try repairing the violations found and repeat the process of structural and behavioural verification.
9. **Analyze results.** Compare the approaches and analyze the results for each component and deviation class separately.
10. **State limitations.** Document uncertainties, test coverage, annotations restrictions, and threats to validity.

It is recommended to control the version of the rulebook, tasks, test suite, dataset, and evaluation scripts whenever possible.

## Reproducibility and Project Organization

I will store the materials required to replicate the experiment, such as:

- The design-system rulebook in version form.
- This protocol for the experiment.
- Task descriptions.
- Generated implementations or the method of generating them.
- Behavioral test descriptions and test code.
- Annotations with ground truth.
- Results from structural evaluation.
- Behavioral tests results and logs.
- Scripts for metric calculations.
- Repair results and post-repair results.
- Experiment setup and dependencies.
- Tables with final results and their analysis.

Below is the suggested initial directory structure. The directories can be added as the respective part is done.

src/docs/
├── experimental-protocol.md
└── rulebook/
    ├── README.md
    ├── component-scope.md
    ├── carbon-api-reference.md
    ├── structural-rules.md
    ├── behavioral-requirements.md
    ├── evaluation-categories.md
    └── scope-limitations.md

evidence/
├── carbon-version/
├── api-declarations/
└── verification-log.md

experiments/
├── tasks/
├── dataset/
├── ground-truth/
├── structural-results/
├── behavioral-results/
├── repair-results/
└── analysis/

## Threats to Validity and Limitations

### 12.1 Construct Validity

The chosen set of rules may not encompass all aspects of design-system compliance, and the behavioural tests may include just some of the possible interactions.

**Mitigation:** I will carefully specify the requirements, check the tests against the task descriptions, and outline the scope of the compliance and equivalence claims.

### 12.2 Internal Validity

Dependencies, differences in prompts, test environment, or in the source code could have an effect on the findings.

**Mitigation:** I will have a constant environment, save the generated code, employ the same structural checker in both methods, and note any changes made during the study.

### 12.3 Ground-Truth Validity

Some of the rules and implementations may be ambiguous. The discrepancies in annotations could impact the precision and false-positive ratio.

**Mitigation:** I will rely on the same written criteria for all implementations, retain the evidence, note the disagreements, and have independent review if possible.

### 12.4 External Validity

The study includes only three Carbon components and specific tasks. The results of the study might not be applicable to other design systems, frameworks, components, or large production applications.

**Mitigation:** I will specify the scope of my research and refrain from making claims about anything outside of the tested dataset.

### 12.5 Limitations of Behavioural Tests

Successfully passing a finite set of tests does not guarantee that an implementation is behaviourally equivalent in all situations.

**Mitigation:** I will note which assertions have been tested and use the wording "behaviourally equivalent under the specified test conditions."

### 12.6 Class Imbalance

In case the number of positive cases is very different from the number of negative cases, or vice versa, aggregate metrics might be misleading.

**Mitigation:** I will provide the size of each class separately, confusion matrices, and results per component along with aggregate metrics.

## Protocol Versioning and Modifications

The protocol and rulebook have to be versioned before the main experiment starts. Should there be any changes to the rules, tasks, behavioral assertions, classification criteria, or metrics, I will document the following details:

- Previous and new version numbers.
- Reason for the change.
- Date of modification.
- Timing of modification relative to the main evaluation.
- Potential impact on the comparability of results.

If the changes affect the evaluation criteria, then both approaches have to be recalculated consistently wherever possible. Modifying the protocol should not be done to enhance the performance of one approach.

A pilot study can be used to adjust the protocol. Pilot data has to be separated from the evaluation results.

## Expected Outputs

The expected outputs of this research are:

- Version-controlled Carbon design-system rulebook based on API evidence.
- A replicable dataset of front-end activities and their implementations.
- Ground truth labels on structural compliance and behavioural correctness.
- A baseline structural evaluation method.
- A functionally equivalent evaluation approach.
- Comparison of precision, false positive ratio, recall, and F1 score.
- An investigation of structural divergences that still provide the desired behavior.
- An evaluation of automated repair and behavior preservation in isolation.
- An exposition of limitations and validity threats.

These are the expected outputs. They cannot be mentioned as results of the experiment until the experiment is performed.

## How the Results Will Be Interpreted

The primary aim of this experiment is to understand whether behavioural verification affects the accuracy of structural violation detection.

Compliance with structural requirements and correctness of behavioural implementations are related phenomena, but they are not the same thing. Functional-equivalence checks may assist in detecting instances when a structural deviation has no effect on the required behaviour. But functional-equivalence checks do not provide automatic override of any mandatory requirements.

This means that the rulebook must make explicit what constraints are mandatory and what alternative implementations are allowed. The same principles should apply for determining ground truth and testing both approaches.

In case when Approach B results in better precision and less false positives without decreasing recall to an unacceptable level, the outcome would indicate that the behavioural verification helps with detection of violations of the selected components, tasks, rules, and test conditions. Of course, the conclusions will be confined to those components, tasks, rules, and test conditions only.

Repairing of the detected violations will answer another question in the next experiment: whether violations can be repaired while maintaining required behaviour.

## Literature Review and References

The following publications or research areas can be considered candidates for inclusion into the literature review and explanation of the background of this study:

- Design2Code — potentially relevant to assessment of frontend implementations produced using AI and comparisons between produced interfaces and reference implementations.
- WebUIBench — potentially relevant to benchmarking design and evaluation of produced web interfaces.
- DesignCoder — potentially relevant to AI-based production of frontend code and implementation.
- DesignRepair (ICSE 2025) — potentially relevant to automated repairing of produced or malfunctioning implementations.
- Design-System-Aware Development with AI (2026) — potentially relevant to design-system constraint usage in AI-based frontend production.

These sources are merely starting points for further investigation and not proof that all parts of this experimental protocol have been previously proven. Before using them as proof of the methodology, I will make sure about their publication and will indicate what methods or findings are relevant to this experiment and how they confirm or contradict the methodology of the proposed study.