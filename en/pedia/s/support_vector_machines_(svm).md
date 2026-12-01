# Support Vector Machines (SVM)

[Support Vector Machines](../s/support_vector_machines_in_trading.md) (SVM) are a set of [supervised learning](../s/supervised_learning.md) methods used for classification, regression, and outliers detection. Developed initially for binary classification problems, SVMs are powerful, versatile algorithms well-suited for a wide [range](../r/range.md) of tasks.

## Fundamentals of SVM

### Basic Idea

The fundamental idea behind SVM is to find the best separating hyperplane that divides a dataset into classes. In a 2D space, this is analogous to drawing a line that best separates the data points into different classes. The goal is to maximize the [margin](../m/margin.md), i.e., the distance between the hyperplane and the closest data point from either class. This hyperplane is referred to as the optimal hyperplane.

### Mathematical Formulation

For labeled training pairs \((x_i,y_i)\), the feature vector is \(x_i\) and the class is \(y_i\in\{-1,+1\}\). Predict the class from the sign of \(f(x)\). The decision boundary is where \(f(x)=0\).

<!-- formula-chart: linear-svc -->

\[ f(x)=w^\top x+b,\qquad \hat y=\operatorname{sign} f(x) \]

For separable data, the hard-margin fit minimizes the squared norm subject to each observation lying on the correct side of its margin. The distance between \(f(x)=-1\) and \(f(x)=1\) is \(2/\lVert w\rVert\).

<!-- formula-chart: linear-svc -->

\[ \min_{w,b}\frac12\lVert w\rVert^2,\qquad y_i f(x_i)\geq 1\quad(1\leq i\leq n) \]

<!-- formula-chart: linear-svc -->

\[ \operatorname{width}=\frac{2}{\lVert w\rVert} \]

The soft-margin fit penalizes shortfalls in the signed score \(y_i f(x_i)\). The coefficient \(C\) controls the cost of these hinge losses. The calculator fits the one-predictor case in either mode.

<!-- formula-chart: linear-svc -->

\[ \min_{w,b}\left[\frac12\lVert w\rVert^2+C\sum_{i=1}^n\max(0,1-y_i f(x_i))\right] \]

{% include formula_chart.html id="linear-svc" %}

### Support Vectors

Support vectors are the training observations with nonzero coefficients in the dual solution. In a hard-margin fit they lie on the margin. In a soft-margin fit they may also lie inside the margin or on the wrong side of the boundary.

## Types of SVM

### Linear SVM

Linear SVM works well when the data is linearly separable, meaning a single line can separate the classes in a 2D space, or a hyperplane can separate them in a higher-dimensional space. The objective is to find this optimal hyperplane.

### Non-Linear SVM

When data is not linearly separable, SVM can still be used through the application of the kernel trick. The kernel function transforms the input space into a higher-dimensional space where a hyperplane can effectively separate the classes.

#### Common Kernel Functions

A kernel evaluates an inner product in a feature space using the original inputs. The calculator varies a coordinate of one of two editable vectors.

<!-- formula-chart: svm-kernels -->

\[ K_{\mathrm{lin}}(x,z)=x^\top z \]

<!-- formula-chart: svm-kernels -->

\[ K_{\mathrm{poly}}(x,z)=(\gamma x^\top z+c)^d \]

<!-- formula-chart: svm-kernels -->

\[ K_{\mathrm{RBF}}(x,z)=\exp(-\gamma\lVert x-z\rVert^2) \]

<!-- formula-chart: svm-kernels -->

\[ K_{\mathrm{sigmoid}}(x,z)=\tanh(\gamma x^\top z+c) \]

Use \(\gamma\geq0\) for Gaussian similarity and a positive integer \(d\) for the polynomial. The sigmoid similarity is positive semidefinite only for some choices of data and parameters.

{% include formula_chart.html id="svm-kernels" %}

### SVM for Regression (SVR)

[Support vector regression](../s/support_vector_regression.md) fits continuous responses. The linear example uses one predictor \(x\) and an \(\epsilon\)-tube around its fitted line.

An error of magnitude at most \(\epsilon\) contributes zero loss. Errors beyond the tube contribute their excess magnitude. The penalty \(C\) balances this sum against the norm of the weights.

<!-- formula-chart: linear-epsilon-svr -->

\[ L_\epsilon(y,f(x))=\max(0,|y-f(x)|-\epsilon) \]

<!-- formula-chart: linear-epsilon-svr -->

\[ \min_{w,b}\left[\frac12\lVert w\rVert^2+C\sum_{i=1}^n L_\epsilon(y_i,f(x_i))\right] \]

{% include formula_chart.html id="linear-epsilon-svr" %}

### SVM for Outlier Detection

One-Class SVM, an extension of SVM, is particularly useful for outlier detection and [anomaly detection](../a/anomaly_detection.md). It fits an SVM model to the 'normal' data and identifies outliers that fall outside the learned decision boundary.

## Implementation of SVM

### Libraries and Tools

1. **scikit-learn**: A popular Python library for [machine learning](../m/machine_learning.md), which provides [robust](../r/robust.md) support for SVM through its `svm` module. scikit-learn
2. **LIBSVM**: A library for [Support Vector Machines](../s/support_vector_machines_in_trading.md) that is widely used for SVM implementation. LIBSVM
3. **[TensorFlow](../t/tensorflow.md)**: An [open](../o/open.md)-source library for [machine learning](../m/machine_learning.md) that also supports SVM implementations. TensorFlow SVM
4. **[KERAS](../k/keras.md)**: An [open](../o/open.md)-source software library that provides a Python interface for [artificial neural networks](../a/artificial_neural_networks.md) and also has modules to integrate SVM. KERAS

### Example Code in Python

Here is a simple example of implementing a linear SVM using `scikit-learn`:

```python
from sklearn import svm
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split

# Generate a random dataset
X, y = make_classification(n_samples=100, n_features=2, n_redundant=0, n_classes=2, random_state=42)

# Split the dataset into training and testing sets
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42)

# Create a linear SVM classifier
clf = svm.SVC(kernel='linear')

# Train the classifier
clf.fit(X_train, y_train)

# Make predictions
y_pred = clf.predict(X_test)

print("Predictions: ", y_pred)
print("Accuracy: ", clf.score(X_test, y_test))
```

## Applications of SVM

### Financial Market Prediction

SVMs are extensively used in the [finance](../f/finance.md) [industry](../i/industry.md) for stock price prediction, [risk management](../r/risk_management.md), and [algorithmic trading](../a/algorithmic_trading.md). They can model complex relationships in financial data and provide [robust](../r/robust.md) predictive capabilities.

### Medical Diagnosis

In medical diagnosis, SVMs help in classifying diseases based on symptoms or test results. For instance, SVMs can distinguish between cancerous and non-cancerous cells.

### Bioinformatics

Bioinformatics involves large datasets, such as gene expression data. SVMs can classify and analyze this data effectively to identify gene functions and interactions.

### Image and Speech Recognition

SVMs are widely used in image and [speech recognition](../s/speech_recognition.md) systems. They help in handwriting recognition, face detection, and voice classification.

### Text Categorization

[Support Vector Machines](../s/support_vector_machines_in_trading.md) can efficiently categorize text, such as emails, news articles, and [social media](../s/social_media.md) posts, into predefined categories. They are useful in spam detection, [sentiment analysis](../s/sentiment_analysis.md), and topic classification.

## Challenges with SVM

1. **High Computational Cost**: Training SVM with large datasets can be time-consuming and require substantial computational resources.
2. **Choice of Kernel**: Selecting an appropriate kernel function and tuning its parameters is critical and can be challenging.
3. **Sensitivity to Parameter Selection**: The performance of SVM is sensitive to the choice of parameters like C (regularization) and γ ([gamma](../g/gamma.md) in RBF kernel).

## Summary

[Support Vector Machines](../s/support_vector_machines_in_trading.md) are powerful, versatile machine [learning algorithms](../l/learning_algorithms_in_trading.md) capable of handling classification, regression, and outlier detection tasks. They are particularly well-suited for complex, high-dimensional datasets. Despite their computational complexity and sensitivity to parameter tuning, their ability to find optimal hyperplanes and their proficiency with kernel methods make them an essential tool in a data scientist's arsenal.
