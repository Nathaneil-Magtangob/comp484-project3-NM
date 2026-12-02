import java.io.File;
import java.io.FileNotFoundException;
import java.util.Arrays;
import java.util.Scanner;

public class Project3 {

    public static void main(String[] args) throws FileNotFoundException {
        Scanner sc = new Scanner(new File("input.txt"));
        double n = sc.nextDouble();
        int m = sc.nextInt();

        double[] x = new double[m];
        double[] y = new double[m];

        for (int i = 0; i < m; i++) {
            x[i] = sc.nextDouble();
            y[i] = sc.nextDouble();
        }
        sc.close();

        // Rectilinear distance: median of x values minimizes total |x - p|
        double[] sortedX = Arrays.copyOf(x, m);
        Arrays.sort(sortedX);

        double pRectilinear;
        if (m % 2 == 1) {
            pRectilinear = sortedX[m / 2];
        } else {
            pRectilinear = (sortedX[m / 2 - 1] + sortedX[m / 2]) / 2.0;
        }

        double dRectilinear = 0.0;
        for (int i = 0; i < m; i++) {
            dRectilinear += y[i] + Math.abs(x[i] - pRectilinear);
        }

        // Euclidean distance: binary search p between 0 and n using slope of total distance
        double low = 0.0;
        double high = n;
        for (int i = 0; i < 100; i++) {
            double mid = (low + high) / 2.0;
            double eps = 1e-6;
            double dLeft = totalEuclidean(x, y, mid - eps);
            double dRight = totalEuclidean(x, y, mid + eps);

            if (dLeft > dRight) {
                low = mid;
            } else {
                high = mid;
            }
        }

        double pEuclidean = (low + high) / 2.0;
        double dEuclidean = totalEuclidean(x, y, pEuclidean);

        System.out.println(pRectilinear + " " + dRectilinear);
        System.out.println(pEuclidean + " " + dEuclidean);
    }

    public static double totalEuclidean(double[] x, double[] y, double p) {
        double sum = 0.0;
        for (int i = 0; i < x.length; i++) {
            double dx = x[i] - p;
            sum += Math.sqrt(dx * dx + y[i] * y[i]);
        }
        return sum;
    }
}