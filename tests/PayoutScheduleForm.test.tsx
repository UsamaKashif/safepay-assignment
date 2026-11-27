import { fireEvent, render, screen } from "@testing-library/react";
import { PayoutScheduleForm } from "@/components/merchant/PayoutScheduleForm";

beforeAll(() => {
  class ResizeObserverMock {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  global.ResizeObserver = ResizeObserverMock;
});

describe("PayoutScheduleForm", () => {
  it("disables Save until a different schedule is selected", () => {
    const onSubmit = jest.fn();
    render(
      <PayoutScheduleForm value="weekly" onSubmit={onSubmit} />
    );

    const save = screen.getByRole("button", { name: "Save changes" });
    expect(save).toBeDisabled();

    fireEvent.click(screen.getByRole("radio", { name: /Daily/i }));
    expect(save).not.toBeDisabled();

    fireEvent.click(save);
    expect(onSubmit).toHaveBeenCalledWith("daily");
  });

  it("mirrors the committed value after submit, so a rollback resets the selection", () => {
    const onSubmit = jest.fn();
    const { rerender } = render(
      <PayoutScheduleForm value="weekly" onSubmit={onSubmit} />
    );

    fireEvent.click(screen.getByRole("radio", { name: /Daily/i }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    expect(onSubmit).toHaveBeenCalledWith("daily");

    // Optimistic write: parent passes the new value while saving.
    rerender(<PayoutScheduleForm value="daily" onSubmit={onSubmit} isSaving />);
    expect(screen.getByRole("radio", { name: /Daily/i })).toBeChecked();

    // Server rejected: parent rolls the value back.
    rerender(<PayoutScheduleForm value="weekly" onSubmit={onSubmit} />);
    expect(screen.getByRole("radio", { name: /Weekly/i })).toBeChecked();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
  });

  it("disables radio options while isSaving", () => {
    render(
      <PayoutScheduleForm value="weekly" onSubmit={jest.fn()} isSaving />
    );

    for (const label of ["Daily", "Weekly", "Monthly", "Manual"]) {
      expect(screen.getByRole("radio", { name: new RegExp(label, "i") })).toBeDisabled();
    }
    expect(screen.getByRole("button", { name: /Saving/i })).toBeDisabled();
  });
});